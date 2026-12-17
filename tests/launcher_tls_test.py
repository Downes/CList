"""Desktop certificate provisioning without changing trust stores or user certificates."""
import ast
import os
import pathlib
import shutil
import ssl
import tempfile
import time
import types
import unittest
from unittest import mock

BASE = pathlib.Path(__file__).resolve().parents[1]


def functions():
    tree = ast.parse((BASE / 'launcher.py').read_text(encoding='utf-8'))
    names = {'setup_tls', 'certificate_covers', 'get_or_create_certs', 'parse_args', 'desktop_base_url'}
    nodes = [n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name in names]
    scope = dict(os=os, ssl=ssl, time=time, tempfile=tempfile, shutil=shutil,
                 platform=types.SimpleNamespace(system=lambda: 'Windows'),
                 subprocess=types.SimpleNamespace(run=None), sys=__import__('sys'),
                 argparse=__import__('argparse'), TLS_NAMES=('localhost','localhost.mooc.ca','127.0.0.1','::1'),
                 get_mkcert_exe=lambda: 'mkcert-fixture', _install_ca_firefox_windows=lambda _: None)
    exec(compile(ast.Module(body=nodes, type_ignores=[]), 'launcher.py', 'exec'), scope)
    return scope


class LauncherTlsTest(unittest.TestCase):
    def temporary(self):
        return tempfile.TemporaryDirectory(dir=BASE / 'outputs', prefix='tls-test-')

    def test_new_certificate_staged_with_both_hostnames(self):
        scope = functions()
        with self.temporary() as directory:
            commands = []
            def run(command, **kwargs):
                commands.append(command)
                if '-cert-file' in command:
                    pathlib.Path(command[command.index('-cert-file')+1]).write_text('new-cert', encoding='utf-8')
                    pathlib.Path(command[command.index('-key-file')+1]).write_text('new-key', encoding='utf-8')
                return types.SimpleNamespace(returncode=0)
            scope['subprocess'].run = run
            scope['certificate_covers'] = lambda cert, key: pathlib.Path(cert).read_text(encoding='utf-8') == 'new-cert'
            cert, key = scope['setup_tls'](directory)
            self.assertEqual(pathlib.Path(cert).read_text(encoding='utf-8'), 'new-cert')
            self.assertEqual(pathlib.Path(key).read_text(encoding='utf-8'), 'new-key')
            self.assertEqual(commands[-1][-4:], list(scope['TLS_NAMES']))
            self.assertNotEqual(commands[-1][commands[-1].index('-cert-file')+1], cert)

    def test_existing_complete_pair_is_reused_without_setup(self):
        scope = functions()
        scope['get_certs_dir'] = lambda: 'fixture-certs'
        scope['certificate_covers'] = lambda *args: True
        scope['setup_tls'] = mock.Mock(side_effect=AssertionError('unexpected regeneration'))
        self.assertEqual(scope['get_or_create_certs'](), ('fixture-certs'+os.sep+'localhost.pem', 'fixture-certs'+os.sep+'localhost-key.pem'))

    def test_legacy_pair_triggers_upgrade(self):
        scope = functions()
        scope['get_certs_dir'] = lambda: 'fixture-certs'
        scope['certificate_covers'] = lambda *args: False
        setup = mock.Mock(return_value=('updated-cert','updated-key'));scope['setup_tls'] = setup
        self.assertEqual(scope['get_or_create_certs'](), ('updated-cert','updated-key'))
        setup.assert_called_once_with('fixture-certs')

    def test_failed_upgrade_retains_usable_legacy_pair(self):
        scope = functions();scope['get_certs_dir'] = lambda: 'fixture-certs'
        scope['certificate_covers'] = lambda cert,key,hosts=None: hosts == ('localhost',)
        scope['setup_tls'] = lambda directory: None
        with mock.patch('sys.stderr', new=__import__('io').StringIO()) as output:
            self.assertTrue(scope['get_or_create_certs']()[0].endswith('localhost.pem'))
            self.assertIn('retained',output.getvalue())

    def test_failed_staged_generation_keeps_original_pair(self):
        scope = functions()
        with self.temporary() as directory:
            cert=pathlib.Path(directory)/'localhost.pem';key=pathlib.Path(directory)/'localhost-key.pem'
            cert.write_text('old-cert',encoding='utf-8');key.write_text('old-key',encoding='utf-8')
            scope['subprocess'].run=lambda command,**kwargs: types.SimpleNamespace(returncode=0 if '-install' in command else 1)
            self.assertIsNone(scope['setup_tls'](directory))
            self.assertEqual(cert.read_text(encoding='utf-8'),'old-cert');self.assertEqual(key.read_text(encoding='utf-8'),'old-key')

    def test_partial_install_failure_rolls_back_pair(self):
        scope=functions()
        with self.temporary() as directory:
            cert=pathlib.Path(directory)/'localhost.pem';key=pathlib.Path(directory)/'localhost-key.pem'
            cert.write_text('old-cert',encoding='utf-8');key.write_text('old-key',encoding='utf-8')
            def run(command,**kwargs):
                if '-cert-file' in command:
                    pathlib.Path(command[command.index('-cert-file')+1]).write_text('new-cert',encoding='utf-8')
                    pathlib.Path(command[command.index('-key-file')+1]).write_text('new-key',encoding='utf-8')
                return types.SimpleNamespace(returncode=0)
            scope['subprocess'].run=run;scope['certificate_covers']=lambda *args: True
            replace=os.replace
            def fail_key(source,destination):
                if destination==str(key):raise OSError('test replacement failure')
                return replace(source,destination)
            with mock.patch.object(os,'replace',side_effect=fail_key):
                with self.assertRaises(OSError):scope['setup_tls'](directory)
            self.assertEqual(cert.read_text(encoding='utf-8'),'old-cert');self.assertEqual(key.read_text(encoding='utf-8'),'old-key')

    def test_name_expiry_and_pair_validation(self):
        scope=functions();cert={'subjectAltName':[('DNS','localhost'),('DNS','localhost.mooc.ca')], 'notBefore':'Jan  1 00:00:00 2020 GMT','notAfter':'Jan  1 00:00:00 2035 GMT'}
        with mock.patch.object(ssl._ssl,'_test_decode_cert',return_value=cert), mock.patch.object(ssl,'SSLContext') as context:
            self.assertTrue(scope['certificate_covers']('cert','key'))
            context.return_value.load_cert_chain.assert_called_once_with('cert','key')
            cert['subjectAltName']=[('DNS','localhost')];self.assertFalse(scope['certificate_covers']('cert','key'))
            cert['subjectAltName'].append(('DNS','localhost.mooc.ca'));cert['notAfter']='Jan  1 00:00:00 2021 GMT'
            self.assertFalse(scope['certificate_covers']('cert','key'))

    def test_host_option_is_local_only_and_preserves_default(self):
        scope=functions()
        with mock.patch('sys.argv',['launcher.py']):self.assertEqual(scope['parse_args']().host,'localhost')
        with mock.patch('sys.argv',['launcher.py','--host','localhost.mooc.ca']):self.assertEqual(scope['parse_args']().host,'localhost.mooc.ca')
        with mock.patch('sys.argv',['launcher.py','--host','external.example']), mock.patch('sys.stderr',new=__import__('io').StringIO()):
            with self.assertRaises(SystemExit):scope['parse_args']()

    def test_orcid_host_never_downgrades_or_uses_legacy_cert(self):
        scope=functions();scope['certificate_covers']=lambda *args: False
        with self.assertRaises(RuntimeError):scope['desktop_base_url'](('cert','key'),'localhost.mooc.ca',51888)
        with self.assertRaises(RuntimeError):scope['desktop_base_url'](None,'localhost.mooc.ca',51888)
        self.assertEqual(scope['desktop_base_url'](None,'localhost',51888),'http://localhost:51888')
        scope['certificate_covers']=lambda *args: True
        self.assertEqual(scope['desktop_base_url'](('cert','key'),'localhost.mooc.ca',51888),'https://localhost.mooc.ca:51888')
