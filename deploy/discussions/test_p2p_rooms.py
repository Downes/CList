"""Pure SQLite protocol checks; no network, Flask or production DB."""
import concurrent.futures
import json
import os
import secrets
import tempfile
import unittest
import uuid

from p2p_rooms import DirectoryError, LEASE_SECONDS, P2pDirectory


class LeasedRooms(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.now = 1000000
        self.path = os.path.join(self.tmp.name, "rooms.sqlite3")
        self.directory = P2pDirectory(self.path, lambda: self.now)
        self.room = str(uuid.uuid4())
        self.alice = secrets.token_hex(32)
        self.bob = secrets.token_hex(32)
        self.create()

    def apply(self, action, account="alice", peer="peer-alice", lease=None, **extra):
        return self.directory.apply(account, {
            "action": action, "roomId": self.room, "peerId": peer,
            "lease": self.alice if lease is None else lease, **extra,
        })

    def create(self, **extra):
        return self.apply("create", name="Test6", public=False, **extra)

    def invite_bob(self):
        ticket, status = self.apply("admit", targetPeerId="peer-bob")
        self.assertEqual(status, 201)
        return ticket["ticket"]

    def join_bob(self, ticket=None):
        return self.apply("join", "bob", "peer-bob", self.bob,
                          ticket=ticket or self.invite_bob())

    def denied(self, status, fn):
        with self.assertRaises(DirectoryError) as caught:
            fn()
        self.assertEqual(caught.exception.status, status)

    def peers(self):
        rooms = self.directory.list_rooms()
        return [p["peerId"] for r in rooms for p in r["participants"]]

    def test_creator_alone_is_joinable_and_explicit_retry_is_idempotent(self):
        self.assertEqual(self.create()[1], 201)
        self.assertEqual(self.peers(), ["peer-alice"])
        self.assertEqual(self.directory.list_rooms()[0]["expiresAt"], self.now + LEASE_SECONDS)
        self.assertEqual(self.directory.list_rooms(public_only=True), [])

    def test_last_participant_leave_removes_room_immediately(self):
        self.join_bob()
        self.apply("leave")
        self.assertEqual(self.peers(), ["peer-bob"])
        self.assertEqual(self.directory.list_rooms()[0]["joinInfo"]["peerId"], "peer-bob")
        self.apply("leave", "bob", "peer-bob", self.bob)
        self.assertEqual(self.directory.list_rooms(), [])
        self.assertEqual(self.apply("leave")[1], 200)  # lost response retry

    def test_heartbeat_renews_only_own_lease_and_creator_can_expire(self):
        self.join_bob()
        self.now += LEASE_SECONDS - 10
        self.apply("heartbeat", "bob", "peer-bob", self.bob)
        self.now += 10
        self.assertEqual(self.peers(), ["peer-bob"])
        self.denied(404, lambda: self.apply("heartbeat"))
        self.now += LEASE_SECONDS - 10
        self.assertEqual(self.directory.list_rooms(), [])

    def test_surviving_guest_can_admit_new_participant(self):
        self.join_bob()
        self.apply("leave")
        ticket = self.apply("admit", "bob", "peer-bob", self.bob, targetPeerId="peer-cara")[0]["ticket"]
        cara = secrets.token_hex(32)
        self.apply("join", "cara", "peer-cara", cara, ticket=ticket)
        self.apply("leave", "bob", "peer-bob", self.bob)
        self.assertEqual(self.peers(), ["peer-cara"])

    def test_no_name_only_heartbeat_or_unadmitted_registration(self):
        self.denied(403, lambda: self.apply("join", "bob", "peer-bob", self.bob, ticket=self.bob))
        self.denied(404, lambda: self.apply("heartbeat", "bob", "peer-bob", self.bob))
        self.denied(403, lambda: self.apply("heartbeat", "bob"))
        self.denied(403, lambda: self.apply("heartbeat", lease=self.bob))
        self.denied(403, lambda: self.apply("leave", "bob"))
        self.denied(403, lambda: self.apply("admit", "bob", targetPeerId="peer-bob"))
        self.assertEqual(self.peers(), ["peer-alice"])

    def test_ticket_bound_to_peer_room_and_single_use(self):
        ticket = self.invite_bob()
        self.denied(403, lambda: self.apply("join", "cara", "peer-cara", self.bob, ticket=ticket))
        self.denied(403, lambda: self.directory.apply("bob", {
            "action": "join", "roomId": str(uuid.uuid4()), "peerId": "peer-bob",
            "lease": self.bob, "ticket": ticket,
        }))
        self.assertEqual(self.join_bob(ticket)[1], 201)
        self.assertEqual(self.join_bob(ticket)[1], 201)  # exact idempotent receipt
        self.denied(403, lambda: self.apply("join", "other", "peer-bob", secrets.token_hex(32), ticket=ticket))

    def test_ticket_invalid_after_issuer_departure(self):
        self.join_bob()
        ticket = self.apply("admit", targetPeerId="peer-cara")[0]["ticket"]
        self.apply("leave")
        self.denied(403, lambda: self.apply("join", "cara", "peer-cara", self.bob, ticket=ticket))
        self.assertEqual(self.peers(), ["peer-bob"])

    def test_directory_rejects_room_hijack_or_visibility_change(self):
        self.denied(409, lambda: self.directory.apply("bob", {
            "action": "create", "roomId": str(uuid.uuid4()), "name": "Test6",
            "public": True, "peerId": "peer-bob", "lease": self.bob,
        }))
        self.denied(409, lambda: self.apply("create", name="Test6", public=True))
        self.assertFalse(self.directory.list_rooms()[0]["public"])

    def test_public_projection_contains_no_account_or_secrets(self):
        self.join_bob()
        serialized = json.dumps(self.directory.list_rooms())
        for value in (self.alice, self.bob, '"account"', '"creator"', '"lease_hash"', '"ticket"'):
            self.assertNotIn(value, serialized)
        # Explicitly public discussion exposes only declared room/peer metadata.
        other = str(uuid.uuid4())
        self.directory.apply("cara", {"action": "create", "name": "Public",
            "public": True, "roomId": other, "peerId": "peer-cara", "lease": secrets.token_hex(32)})
        self.assertEqual([r["name"] for r in self.directory.list_rooms(True)], ["Public"])

    def test_independent_worker_instances_and_concurrent_heartbeat_leave(self):
        self.join_bob()
        second = P2pDirectory(self.path, lambda: self.now)
        self.now += 40
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as workers:
            renew = workers.submit(second.apply, "bob", {
                "action": "heartbeat", "roomId": self.room, "peerId": "peer-bob", "lease": self.bob})
            leave = workers.submit(self.apply, "leave")
            self.assertEqual(renew.result()[1], 200)
            self.assertEqual(leave.result()[1], 200)
        self.assertEqual(self.peers(), ["peer-bob"])
        self.assertEqual(second.list_rooms()[0]["expiresAt"], self.now + LEASE_SECONDS)


if __name__ == "__main__":
    unittest.main(verbosity=2)
