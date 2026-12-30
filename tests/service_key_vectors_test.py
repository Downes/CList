"""Test values for docs/service-authentication.md: service-key derivation
(section 4.3, Appendix A) and the WebSocket signature (section 11.2, Appendix B).

Checks that the reference code reproduces every published value, and that the
appendices themselves still carry those same values, so the spec and this test
cannot drift apart silently.

Run: python3 tests/service_key_vectors_test.py
Needs the `cryptography` package; the test is skipped without it.
"""
from pathlib import Path
import base64
import unittest

try:
    from cryptography.exceptions import InvalidSignature
    from cryptography.hazmat.primitives.kdf.hkdf import HKDF
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
except ImportError:  # pragma: no cover - only on machines without the package
    HKDF = None

SPEC = Path(__file__).resolve().parents[1] / 'docs' / 'service-authentication.md'
SECRET = bytes(range(32))
B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'

# Expected values exactly as published in Appendix A: info -> (seed, public key, DID)
VECTORS = {
    'https://survey.example.org#0': (
        '990d26fbf164c6225172337f7ead73f3df1340e7540ff9fd12845bab6f5d1e13',
        'aaa30eb268cc12e50938895e691d952d343d3f27992afff571f0278eefee167a',
        'did:key:z6MkqwMZbqxJE3sYKR6B6UUVJzL6JiUQ2c3pvxu7si3JCAc1'),
    'https://survey.example.org#1': (
        '4135d23e11875f7828307daa0e0e8ffdf62ba14339c11d4dec30d2b62a0f9623',
        '830f87f4e607b90af5fbbf79a6a8d2661ea57d772491da1c5410ab0abb778248',
        'did:key:z6MkoGsBxFAF61CVPBrYwpgxgtXoFXcqKfKK7Uv8W3sgm6go'),
    'http://127.0.0.1:8787#0': (
        'be976bb0ee6266dad07ae253aead611f749cd8efe103fe608980fc8595a32ef2',
        '6ae9e22dd3324adfa8292f7ea4ccb2ee3a044000c54509529b46db43dfd64bab',
        'did:key:z6Mkmec7HcykbNbvpcD5gCXBtmK2GXtTeuW9srRvwpE39nAE'),
    'shared:AAECAwQFBgcICQoLDA0ODw#0': (
        '912b35e806d587a34fa8d3138ec659d122a5e20c390631e246aad506d3d46240',
        '3b87ae84b6eabb0e966b7d596f21223c73446e47717b41a23224b48bc1e8f7d5',
        'did:key:z6MkiTe6bNhbaksnhJQPdAd3HcQJz1Ds7dD7uEVj5mnreKFi'),
}

# Appendix B: WebSocket signature over the section 11.2 example (unpadded base64url)
WS_SIGNATURE = ('6a3b1R5IK6V1GENEes8Z0ES3JncQ-EqRwjrwDp7XeZoSWyulPYmac89NWcJTX76j'
                '_HtUvP2T0nCEiCYd31yqAw')


def b58(data):
    # base58btc: big-endian number, plus one '1' per leading zero byte
    n = int.from_bytes(data, 'big')
    out = ''
    while n:
        n, r = divmod(n, 58)
        out = B58[r] + out
    return '1' * (len(data) - len(data.lstrip(b'\0'))) + out


def derive(secret, info):
    """Return (seed hex, public key hex, did:key, keyid) for one HKDF info string."""
    seed = HKDF(algorithm=hashes.SHA256(), length=32, salt=b'clist-service-key-v1',
                info=info.encode('utf-8')).derive(secret)
    pub = Ed25519PrivateKey.from_private_bytes(seed).public_key().public_bytes(
        serialization.Encoding.Raw, serialization.PublicFormat.Raw)
    multibase = 'z' + b58(b'\xed\x01' + pub)   # multicodec ed25519-pub, then base58btc
    did = 'did:key:' + multibase
    return seed.hex(), pub.hex(), did, did + '#' + multibase


@unittest.skipIf(HKDF is None, 'cryptography package not installed')
class ServiceKeyVectorsTest(unittest.TestCase):
    def test_derivation_reproduces_every_published_vector(self):
        for info, (seed, pub, did) in VECTORS.items():
            with self.subTest(info=info):
                got_seed, got_pub, got_did, got_keyid = derive(SECRET, info)
                self.assertEqual(got_seed, seed)
                self.assertEqual(got_pub, pub)
                self.assertEqual(got_did, did)
                self.assertEqual(got_keyid, did + '#' + did[len('did:key:'):])
                self.assertTrue(got_did.startswith('did:key:z6Mk'))

    def test_generations_and_services_give_distinct_keys(self):
        # a new generation or a different origin must never reuse a key
        self.assertEqual(len({derive(SECRET, i)[1] for i in VECTORS}), len(VECTORS))

    def test_appendix_still_publishes_these_values(self):
        appendix = SPEC.read_text(encoding='utf-8').split('## Appendix A', 1)[1]
        for info, values in VECTORS.items():
            for value in (info, *values):
                with self.subTest(info=info, value=value):
                    self.assertIn(value, appendix)

    def test_base58_keeps_leading_zero_bytes(self):
        self.assertEqual(b58(b'\0\0\x01'), '112')


@unittest.skipIf(HKDF is None, 'cryptography package not installed')
class WebSocketSignatureTest(unittest.TestCase):
    """Appendix B: the section 11.2 signed text and its Ed25519 signature."""

    def setUp(self):
        seed, _, _, self.keyid = derive(SECRET, 'https://survey.example.org#0')
        self.key = Ed25519PrivateKey.from_private_bytes(bytes.fromhex(seed))
        # five lines joined by a single line feed, none after the last
        self.text = '\n'.join(['clist-ws-auth-v1', 'https://survey.example.org',
                               '8J2xQk7mR1pZ0aVt3cYw5g', '1767100005', self.keyid])

    def test_signed_text_is_five_lines_without_final_line_feed(self):
        data = self.text.encode('utf-8')
        self.assertEqual(len(data), 183)
        self.assertFalse(data.endswith(b'\n'))
        self.assertEqual(data.count(b'\n'), 4)

    def test_signature_matches_and_verifies(self):
        signature = self.key.sign(self.text.encode('utf-8'))
        self.assertEqual(base64.urlsafe_b64encode(signature).rstrip(b'=').decode(),
                         WS_SIGNATURE)
        self.key.public_key().verify(signature, self.text.encode('utf-8'))

    def test_altered_fields_fail_verification(self):
        # negative cases from section 12: changing any signed field breaks the signature
        signature = self.key.sign(self.text.encode('utf-8'))
        other_keyid = derive(SECRET, 'https://survey.example.org#1')[3]
        for old, new in (('1767100005', '1767100006'), (self.keyid, other_keyid),
                         ('https://survey.example.org', 'https://evil.example.org')):
            with self.subTest(field=old):
                altered = self.text.replace(old, new).encode('utf-8')
                with self.assertRaises(InvalidSignature):
                    self.key.public_key().verify(signature, altered)

    def test_appendix_b_still_publishes_these_values(self):
        appendix = SPEC.read_text(encoding='utf-8').split('## Appendix B', 1)[1]
        self.assertIn(WS_SIGNATURE, appendix)
        self.assertIn(self.text, appendix)


if __name__ == '__main__':
    unittest.main()
