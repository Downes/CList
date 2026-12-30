"""Participant-leased P2P discussion directory.

This module is deliberately separate from the generic legacy room directory.
It stores no chat messages and never exposes account IDs or lease credentials.
"""
from contextlib import contextmanager
import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
import time

PROTOCOL = "clist-p2p-leases-v1"
HEARTBEAT_SECONDS = 30
LEASE_SECONDS = 90
TICKET_SECONDS = 120
MAX_ROOMS = 100
MAX_OWNED_ROOMS = 5
MAX_MEMBERS = 32
MAX_TICKETS = 8
MAX_ACCOUNT_MEMBERSHIPS = 32


class DirectoryError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status


def _field(data, key, pattern):
    value = data.get(key)
    if not isinstance(value, str) or not re.fullmatch(pattern, value):
        raise DirectoryError(400, f"Invalid {key}")
    return value


def _room(data):
    return _field(data, "roomId", r"[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}")


def _peer(data, key="peerId"):
    return _field(data, key, r"[A-Za-z0-9_-]{1,256}")


def _secret(data, key):
    return _field(data, key, r"[0-9a-f]{64}")


def _digest(value):
    return hashlib.sha256(value.encode("ascii")).hexdigest()


class P2pDirectory:
    def __init__(self, path, now=time.time):
        self.path = path
        self.now = now
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
        with self._transaction() as db:
            db.execute("""CREATE TABLE IF NOT EXISTS p2p_rooms (
                id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE,
                public INTEGER NOT NULL, creator TEXT NOT NULL
            )""")
            db.execute("""CREATE TABLE IF NOT EXISTS p2p_members (
                room_id TEXT NOT NULL REFERENCES p2p_rooms(id) ON DELETE CASCADE,
                peer_id TEXT NOT NULL UNIQUE, account TEXT NOT NULL,
                lease_hash TEXT NOT NULL, expires_at INTEGER NOT NULL,
                PRIMARY KEY(room_id, peer_id)
            )""")
            db.execute("""CREATE TABLE IF NOT EXISTS p2p_tickets (
                ticket_hash TEXT PRIMARY KEY, room_id TEXT NOT NULL,
                issuer_peer TEXT NOT NULL, target_peer TEXT NOT NULL,
                expires_at INTEGER NOT NULL,
                FOREIGN KEY(room_id, issuer_peer)
                    REFERENCES p2p_members(room_id, peer_id) ON DELETE CASCADE,
                UNIQUE(room_id, target_peer)
            )""")
            db.execute("CREATE INDEX IF NOT EXISTS p2p_member_expiry ON p2p_members(expires_at)")
            db.execute("CREATE INDEX IF NOT EXISTS p2p_ticket_expiry ON p2p_tickets(expires_at)")

    @contextmanager
    def _transaction(self):
        # Gunicorn runs separate processes. SQLite serializes pruning and writes;
        # a per-process Python lock would not protect the on-disk directory.
        db = sqlite3.connect(self.path, timeout=5, isolation_level=None)
        db.row_factory = sqlite3.Row
        try:
            db.execute("PRAGMA foreign_keys=ON")
            db.execute("BEGIN IMMEDIATE")
            yield db
            db.commit()
        except BaseException:
            db.rollback()
            raise
        finally:
            db.close()

    @staticmethod
    def _prune(db, now):
        db.execute("DELETE FROM p2p_tickets WHERE expires_at <= ?", (now,))
        db.execute("DELETE FROM p2p_members WHERE expires_at <= ?", (now,))
        db.execute("""DELETE FROM p2p_rooms WHERE NOT EXISTS
            (SELECT 1 FROM p2p_members WHERE room_id=p2p_rooms.id)""")

    @staticmethod
    def _member(db, room, peer):
        return db.execute(
            "SELECT * FROM p2p_members WHERE room_id=? AND peer_id=?", (room, peer)
        ).fetchone()

    @staticmethod
    def _authorized(member, account, token):
        return (member is not None and member["account"] == account
                and hmac.compare_digest(member["lease_hash"], _digest(token)))

    def _require_member(self, db, room, peer, account, token):
        member = self._member(db, room, peer)
        if member is None:
            raise DirectoryError(404, "Participant lease expired or absent")
        if not self._authorized(member, account, token):
            raise DirectoryError(403, "Invalid participant authorization")
        return member

    @staticmethod
    def _count(db, sql, args=()):
        return db.execute(sql, args).fetchone()[0]

    def _add_member(self, db, room, peer, account, secret, now):
        if db.execute("SELECT 1 FROM p2p_members WHERE peer_id=?", (peer,)).fetchone():
            raise DirectoryError(409, "Peer already holds a participant lease")
        if self._count(db, "SELECT COUNT(*) FROM p2p_members WHERE room_id=?", (room,)) >= MAX_MEMBERS:
            raise DirectoryError(429, "Discussion participant limit reached")
        if self._count(db, "SELECT COUNT(*) FROM p2p_members WHERE account=?", (account,)) >= MAX_ACCOUNT_MEMBERSHIPS:
            raise DirectoryError(429, "Account participant limit reached")
        db.execute("INSERT INTO p2p_members VALUES (?,?,?,?,?)",
                   (room, peer, account, _digest(secret), now + LEASE_SECONDS))

    def list_rooms(self, public_only=False):
        with self._transaction() as db:
            now = int(self.now())
            self._prune(db, now)
            rows = db.execute("""SELECT r.id,r.name,r.public,m.peer_id,m.expires_at
                FROM p2p_rooms r JOIN p2p_members m ON r.id=m.room_id
                WHERE (?=0 OR r.public=1)
                ORDER BY r.name,m.expires_at DESC,m.peer_id""", (int(public_only),))
            rooms = {}
            for row in rows:
                # Multiple fresh join targets permit an explicit retry of a room
                # if the most recent participant vanishes between listing and Join.
                room = rooms.setdefault(row["id"], {
                    "roomId": row["id"], "name": row["name"], "application": "p2p-chat",
                    "public": bool(row["public"]), "joinInfo": {"peerId": row["peer_id"]},
                    "timestamp": row["expires_at"] - LEASE_SECONDS,
                    "expiresAt": row["expires_at"], "participants": [],
                })
                room["participants"].append({"peerId": row["peer_id"], "expiresAt": row["expires_at"]})
            return list(rooms.values())

    def apply(self, account, data):
        if not isinstance(account, str) or not account:
            raise DirectoryError(401, "Account required")
        if not isinstance(data, dict):
            raise DirectoryError(400, "Expected a JSON object")
        action = data.get("action")
        if action not in ("create", "heartbeat", "admit", "join", "leave"):
            raise DirectoryError(400, "Invalid participant action")
        room, peer, token = _room(data), _peer(data), _secret(data, "lease")
        with self._transaction() as db:
            now = int(self.now())
            self._prune(db, now)
            member = self._member(db, room, peer)

            if action == "create":
                name = data.get("name")
                public = data.get("public")
                if (not isinstance(name, str) or name != name.strip() or not 1 <= len(name) <= 120
                        or any(ord(c) < 32 or ord(c) == 127 for c in name)
                        or not isinstance(public, bool)):
                    raise DirectoryError(400, "Invalid discussion name or visibility")
                existing = db.execute("SELECT * FROM p2p_rooms WHERE id=? OR name=?", (room, name)).fetchall()
                if existing:
                    row = existing[0]
                    if (len(existing) == 1 and row["id"] == room and row["name"] == name
                            and bool(row["public"]) == public and row["creator"] == account
                            and self._authorized(member, account, token)):
                        # Idempotent explicit retry of an accepted Create.
                        return {"roomId": room}, 201
                    raise DirectoryError(409, "Discussion name or ID already in use")
                if self._count(db, "SELECT COUNT(*) FROM p2p_rooms") >= MAX_ROOMS:
                    raise DirectoryError(503, "Discussion limit reached")
                if self._count(db, "SELECT COUNT(*) FROM p2p_rooms WHERE creator=?", (account,)) >= MAX_OWNED_ROOMS:
                    raise DirectoryError(429, "Account discussion limit reached")
                db.execute("INSERT INTO p2p_rooms VALUES (?,?,?,?)", (room, name, int(public), account))
                self._add_member(db, room, peer, account, token, now)
                return {"roomId": room}, 201

            if action == "join":
                ticket = _secret(data, "ticket")
                # A successful join can be explicitly retried with the same
                # private lease after a lost response, without creating a member.
                if self._authorized(member, account, token):
                    return {"roomId": room}, 201
                row = db.execute("SELECT * FROM p2p_tickets WHERE ticket_hash=?", (_digest(ticket),)).fetchone()
                if row is None or row["room_id"] != room or row["target_peer"] != peer:
                    raise DirectoryError(403, "Invalid or expired admission ticket")
                self._add_member(db, room, peer, account, token, now)
                db.execute("DELETE FROM p2p_tickets WHERE ticket_hash=?", (_digest(ticket),))
                return {"roomId": room}, 201

            if action == "leave":
                # Absence is idempotent; no unrelated member or room is deleted.
                if member is not None:
                    self._require_member(db, room, peer, account, token)
                    db.execute("DELETE FROM p2p_members WHERE room_id=? AND peer_id=?", (room, peer))
                self._prune(db, now)
                return {"roomId": room}, 200

            self._require_member(db, room, peer, account, token)
            if action == "heartbeat":
                db.execute("UPDATE p2p_members SET expires_at=? WHERE room_id=? AND peer_id=?",
                           (now + LEASE_SECONDS, room, peer))
                return {"roomId": room}, 200

            target = _peer(data, "targetPeerId")
            if target == peer or db.execute("SELECT 1 FROM p2p_members WHERE peer_id=?", (target,)).fetchone():
                raise DirectoryError(409, "Peer already holds a participant lease")
            # An existing ticket can be superseded only by its original issuer.
            previous = db.execute("SELECT issuer_peer FROM p2p_tickets WHERE room_id=? AND target_peer=?",
                                  (room, target)).fetchone()
            if previous and previous["issuer_peer"] != peer:
                raise DirectoryError(409, "An admission is already pending")
            if not previous and self._count(db, "SELECT COUNT(*) FROM p2p_tickets WHERE room_id=? AND issuer_peer=?",
                                             (room, peer)) >= MAX_TICKETS:
                raise DirectoryError(429, "Pending admission limit reached")
            ticket = secrets.token_hex(32)
            db.execute("DELETE FROM p2p_tickets WHERE room_id=? AND target_peer=?", (room, target))
            db.execute("INSERT INTO p2p_tickets VALUES (?,?,?,?,?)",
                       (_digest(ticket), room, peer, target, now + TICKET_SECONDS))
            return {"roomId": room, "ticket": ticket}, 201


def register_p2p_room_routes(app, token_required, data_dir):
    """Attach the versioned directory to the existing service auth/admin gate."""
    from flask import jsonify, request
    directory = P2pDirectory(os.path.join(data_dir, "p2p_rooms.sqlite3"))

    def listing(public_only=False):
        response = jsonify({
            "protocol": PROTOCOL,
            "heartbeatSeconds": HEARTBEAT_SECONDS,
            "leaseSeconds": LEASE_SECONDS,
            "rooms": directory.list_rooms(public_only=public_only),
        })
        response.headers["Cache-Control"] = "no-store"
        return response, 200

    @app.route("/api/discussions/p2p", methods=["GET", "POST"])
    @token_required
    def p2p_discussions(identity):
        if request.method == "GET":
            return listing()
        if not request.is_json:
            return jsonify({"error": "Expected JSON"}), 415
        if request.content_length is not None and request.content_length > 8192:
            return jsonify({"error": "Request too large"}), 413
        try:
            raw = request.stream.read(8193)
            if len(raw) > 8192:
                return jsonify({"error": "Request too large"}), 413
            data = json.loads(raw)
            body, status = directory.apply(identity.qualified_id, data)
            return jsonify(body), status
        except (ValueError, UnicodeError, RecursionError):
            return jsonify({"error": "Invalid JSON"}), 400
        except DirectoryError as error:
            return jsonify({"error": str(error)}), error.status

    @app.route("/api/discussions/p2p/public", methods=["GET"])
    def p2p_public_discussions():
        return listing(public_only=True)

    return directory
