"""Draft host agreements (docs/host-agreements.md, section 5.3.1): the example
document in the draft must validate against docs/clist-host-agreements.schema.json,
and malformed entries must not, so the draft and its schema cannot drift apart
silently.

Run: python3 tests/host_agreements_schema_test.py
Needs the `jsonschema` package; the test is skipped without it.
"""
from pathlib import Path
import copy
import json
import re
import unittest

try:
    import jsonschema
except ImportError:  # pragma: no cover - only on machines without the package
    jsonschema = None

DOCS = Path(__file__).resolve().parents[1] / 'docs'
SPEC_KEY = 'https://w3id.org/clist/host-agreements'


def draft_example():
    """The first JSON block in the draft is the §5.3.1 host document."""
    text = (DOCS / 'host-agreements.md').read_text(encoding='utf-8')
    block = re.search(r'```json\n(.*?)\n```', text, re.S)
    return json.loads(block.group(1))


@unittest.skipIf(jsonschema is None, 'jsonschema not installed')
class HostAgreementsSchemaTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        schema = json.loads((DOCS / 'clist-host-agreements.schema.json').read_text(encoding='utf-8'))
        jsonschema.Draft202012Validator.check_schema(schema)
        cls.validator = jsonschema.Draft202012Validator(schema)
        cls.example = draft_example()

    def errors(self, doc):
        return list(self.validator.iter_errors(doc))

    def entry(self, doc):
        return doc['specs'][SPEC_KEY][0]

    def test_draft_example_is_valid(self):
        self.assertEqual(self.errors(self.example), [])

    def test_acceptedBy_is_optional(self):
        doc = copy.deepcopy(self.example)
        del self.entry(doc)['acceptedBy']
        self.assertEqual(self.errors(doc), [])

    def test_required_fields(self):
        for field in ('version', 'name', 'requestEndpoint', 'services', 'accepts'):
            doc = copy.deepcopy(self.example)
            del self.entry(doc)[field]
            self.assertTrue(self.errors(doc), field)

    def test_origins_must_be_canonical(self):
        for bad in ('https://kvstore.other.org/', 'https://kvstore.other.org/path',
                    'https://user@kvstore.other.org', 'kvstore.other.org', 'ftp://x.org'):
            doc = copy.deepcopy(self.example)
            self.entry(doc)['accepts'] = [bad]
            self.assertTrue(self.errors(doc), bad)
            doc = copy.deepcopy(self.example)
            self.entry(doc)['services'][0]['origin'] = bad
            self.assertTrue(self.errors(doc), 'service ' + bad)

    def test_other_versions_and_duplicates_refused(self):
        doc = copy.deepcopy(self.example)
        self.entry(doc)['version'] = '2.0'
        self.assertTrue(self.errors(doc))
        doc = copy.deepcopy(self.example)
        self.entry(doc)['accepts'] = ['https://a.org', 'https://a.org']
        self.assertTrue(self.errors(doc))

    def test_service_needs_type_and_name_is_bounded(self):
        doc = copy.deepcopy(self.example)
        del self.entry(doc)['services'][0]['type']
        self.assertTrue(self.errors(doc))
        doc = copy.deepcopy(self.example)
        self.entry(doc)['name'] = 'x' * 101
        self.assertTrue(self.errors(doc))


if __name__ == '__main__':
    unittest.main()
