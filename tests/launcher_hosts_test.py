"""Isolated hosts edits only: never touches the machine hosts file or trust store."""
import ast
import importlib.util
from pathlib import Path
import tempfile
import types
import unittest
from unittest import mock

BASE = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('desktop_hosts', BASE / 'desktop_hosts.py')
hosts = importlib.util.module_from_spec(spec)
spec.loader.exec_module(hosts)


class LauncherHostsTest(unittest.TestCase):
    def temporary(self):
        return tempfile.TemporaryDirectory(dir=BASE / 'outputs', prefix='hosts-test-')

    def test_append_preserves_bytes_permissions_and_inode_with_backup(self):
        with self.temporary() as directory:
            path=Path(directory)/'hosts'; original=b'# existing \xff\r\n127.0.0.1 localhost\r\n'
            path.write_bytes(original); before=path.stat()
            result=hosts.install_hosts_mapping(path)
            self.assertEqual(result['status'],'added');self.assertEqual(path.read_bytes(), original+hosts.ENTRY)
            self.assertEqual(Path(result['backup']).read_bytes(),original)
            self.assertEqual(path.stat().st_ino,before.st_ino);self.assertEqual(path.stat().st_mode,before.st_mode)

    def test_setup_is_idempotent_and_no_duplicate_backup(self):
        with self.temporary() as directory:
            path=Path(directory)/'hosts';path.write_bytes(b'# existing')
            first=hosts.install_hosts_mapping(path);data=path.read_bytes()
            second=hosts.install_hosts_mapping(path)
            self.assertEqual(second['status'],'present');self.assertIsNone(second['backup'])
            self.assertEqual(path.read_bytes(),data);self.assertEqual(len(list(Path(directory).glob('*.bak'))),1)
            self.assertTrue(Path(first['backup']).exists())

    def test_user_mapping_with_aliases_case_and_bom_is_preserved(self):
        with self.temporary() as directory:
            path=Path(directory)/'hosts';data=b'\xef\xbb\xbf127.0.0.1 other LOCALHOST.MOOC.CA # personal\r\n';path.write_bytes(data)
            self.assertEqual(hosts.install_hosts_mapping(path)['status'],'present');self.assertEqual(path.read_bytes(),data)

    def test_conflicts_and_duplicate_conflicts_never_write(self):
        for data in [b'10.0.0.2 localhost.mooc.ca\n',b'::1 localhost.mooc.ca\n',b'127.0.0.1 localhost.mooc.ca\n10.0.0.2 localhost.mooc.ca\n']:
            with self.temporary() as directory:
                path=Path(directory)/'hosts';path.write_bytes(data)
                with self.assertRaisesRegex(ValueError,'conflicting'):hosts.install_hosts_mapping(path)
                self.assertEqual(path.read_bytes(),data);self.assertEqual(len(list(Path(directory).glob('*.bak'))),0)

    def test_failed_flush_rolls_back_original_and_retains_backup(self):
        with self.temporary() as directory:
            path=Path(directory)/'hosts';data=b'127.0.0.1 localhost\n';path.write_bytes(data)
            with mock.patch.object(hosts.os,'fsync',side_effect=OSError('fixture disk error')):
                with self.assertRaises(OSError):hosts.install_hosts_mapping(path)
            self.assertEqual(path.read_bytes(),data);self.assertEqual(len(list(Path(directory).glob('*.bak'))),1)

    def test_backup_failure_prevents_hosts_write(self):
        with self.temporary() as directory:
            path=Path(directory)/'hosts';data=b'# existing\n';path.write_bytes(data)
            original_open=Path.open
            def opening(file,*args,**kwargs):
                if args and args[0]=='xb':raise PermissionError('fixture backup denied')
                return original_open(file,*args,**kwargs)
            with mock.patch.object(Path,'open',opening):
                with self.assertRaises(PermissionError):hosts.install_hosts_mapping(path)
            self.assertEqual(path.read_bytes(),data)

    def test_no_privilege_requests_outside_explicit_setup(self):
        with mock.patch.object(hosts,'elevated',return_value=False), mock.patch.object(hosts,'request_elevation',return_value=0) as elevate, mock.patch.object(hosts,'install_hosts_mapping') as write:
            self.assertEqual(hosts.run_setup(),0);elevate.assert_called_once();write.assert_not_called()

    def test_denied_worker_does_not_repeat_elevation(self):
        with mock.patch.object(hosts,'elevated',return_value=False), mock.patch.object(hosts,'request_elevation') as elevate, mock.patch.object(hosts,'setup_message'):
            self.assertEqual(hosts.run_setup(worker=True),1);elevate.assert_not_called()

    def test_windows_elevation_quotes_fixed_worker_command(self):
        with mock.patch.object(hosts.platform,'system',return_value='Windows'), mock.patch.object(hosts,'worker_command',return_value=[r'E:\CList test\CList.exe','--setup-local-hostname-worker']), mock.patch.object(hosts.subprocess,'run',return_value=types.SimpleNamespace(returncode=0)) as run:
            self.assertEqual(hosts.request_elevation(),0)
            command=run.call_args.args[0]
            self.assertIn('-Verb RunAs',command[-1]);self.assertIn('--setup-local-hostname-worker',command[-1])
            self.assertIn('E:\CList test\CList.exe',command[-1])

    def test_launcher_setup_branch_exits_before_server_or_certificate_setup(self):
        tree=ast.parse((BASE/'launcher.py').read_text(encoding='utf-8'));main=next(n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name=='main')
        scope={'args':types.SimpleNamespace(setup_local_hostname=True,setup_local_hostname_worker=False)}
        exec(compile(ast.Module(body=[main],type_ignores=[]),'launcher.py','exec'),scope)
        with mock.patch.dict('sys.modules',{'desktop_hosts':hosts}), mock.patch.object(hosts,'run_setup',return_value=0) as run:
            with self.assertRaises(SystemExit) as result:scope['main']()
            self.assertEqual(result.exception.code,0);run.assert_called_once_with(worker=False)

    def test_readonly_launcher_check_has_no_write_or_elevation(self):
        tree=ast.parse((BASE/'launcher.py').read_text(encoding='utf-8'));main=next(n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name=='main')
        scope={'args':types.SimpleNamespace(setup_local_hostname=False,setup_local_hostname_worker=False,check_local_hostname=True)}
        exec(compile(ast.Module(body=[main],type_ignores=[]),'launcher.py','exec'),scope)
        with mock.patch.dict('sys.modules',{'desktop_hosts':hosts}), mock.patch.object(hosts,'system_hosts_path',return_value=types.SimpleNamespace(read_bytes=lambda:hosts.ENTRY)), mock.patch.object(hosts,'install_hosts_mapping') as write, mock.patch.object(hosts,'request_elevation') as elevate:
            with self.assertRaises(SystemExit) as result:scope['main']()
            self.assertEqual(result.exception.code,0);write.assert_not_called();elevate.assert_not_called()
