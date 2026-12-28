"""Source runtime setup/selection tests; no network, user data, or real pip."""
import importlib.util
import ast
from types import SimpleNamespace
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('localrss_source_runtime', 'localrss_source_runtime.py')
runtime = importlib.util.module_from_spec(spec)
spec.loader.exec_module(runtime)


class SourceRuntimeTest(unittest.TestCase):
    def setUp(self):
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.root = Path(scratch.name)
        self.checkout = self.root / 'source checkout'
        self.checkout.mkdir()
        self.requirements = self.checkout / 'requirements-localrss.txt'
        self.requirements.write_text('aiohttp\n', encoding='utf-8')
        self.database = self.root / 'user data' / 'localrss'
        self.venv = runtime.runtime_directory(self.checkout, self.database)
        self.python = runtime.runtime_python(self.venv)
        self.marker = self.venv / 'clist-requirements.sha256'

    def create_fake_python(self):
        self.python.parent.mkdir(parents=True, exist_ok=True)
        self.python.touch()

    def test_runtime_outside_checkout_and_database_separate_per_checkout(self):
        self.assertFalse(self.venv.is_relative_to(self.checkout))
        self.assertFalse(self.venv.is_relative_to(self.database))
        self.assertNotEqual(self.venv, runtime.runtime_directory(self.root / 'another', self.database))

    def test_setup_uses_venv_installs_all_requirements_then_checks_and_marks_ready(self):
        with patch.object(runtime.venv, 'EnvBuilder') as builder, patch.object(runtime.subprocess, 'run') as run:
            builder.return_value.create.side_effect = lambda _: self.create_fake_python()
            self.assertEqual(runtime.setup_runtime(self.checkout, self.venv), self.python)
            builder.assert_called_once_with(with_pip=True)
            builder.return_value.create.assert_called_once_with(self.venv)
        self.assertEqual([call.args[0] for call in run.call_args_list], [
            [str(self.python), '-m', 'pip', 'install', '-r', str(self.requirements)],
            [str(self.python), str(self.checkout / 'localrss_bundle.py')]])
        self.assertTrue(all(call.kwargs['check'] for call in run.call_args_list))
        self.assertEqual(runtime.ready_runtime(self.checkout, self.venv), self.python)
        self.requirements.write_text('aiohttp\nflask\n', encoding='utf-8')
        self.assertIsNone(runtime.ready_runtime(self.checkout, self.venv))

    def test_failed_pip_or_preflight_never_marks_runtime_ready(self):
        self.create_fake_python()
        for failed_command in (0, 1):
            self.marker.write_text(runtime.requirements_digest(self.checkout), encoding='utf-8')
            failure = subprocess.CalledProcessError(1, 'test')
            effects = [failure] if failed_command == 0 else [None, failure]
            with patch.object(runtime.subprocess, 'run', side_effect=effects):
                with self.assertRaises(subprocess.CalledProcessError):
                    runtime.setup_runtime(self.checkout, self.venv)
            self.assertFalse(self.marker.exists())
            self.assertIsNone(runtime.ready_runtime(self.checkout, self.venv))

    def test_ordinary_launch_never_installs_and_reuses_ready_env_preserving_arguments(self):
        args = ['--host', 'localhost.mooc.ca', '--port', '51888', '--kvstore', 'https://store.invalid']
        with patch.object(runtime, 'is_runtime_current', return_value=False), patch.object(runtime.subprocess, 'call', return_value=0) as call, patch.object(runtime.subprocess, 'run') as run:
            self.assertIsNone(runtime.source_relaunch(self.checkout, self.venv, args))
            self.create_fake_python()
            self.assertIsNone(runtime.source_relaunch(self.checkout, self.venv, args))
            call.assert_not_called()
            self.marker.write_text(runtime.requirements_digest(self.checkout), encoding='utf-8')
            self.assertEqual(runtime.source_relaunch(self.checkout, self.venv, args), 0)
            call.assert_called_once_with([str(self.python), str(self.checkout / 'launcher.py'), *args])
            run.assert_not_called()
        with patch.object(runtime, 'is_runtime_current', return_value=True), patch.object(runtime.subprocess, 'call') as call:
            self.assertIsNone(runtime.source_relaunch(self.checkout, self.venv, args))
            call.assert_not_called()


    def test_launcher_source_selection_and_setup_exit_before_server(self):
        tree = ast.parse(Path('launcher.py').read_text(encoding='utf-8'))
        main = next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == 'main')
        args = SimpleNamespace(setup_local_hostname=False, setup_local_hostname_worker=False,
                               check_local_hostname=False, setup_localrss=False, check_localrss=False)
        scope = {'args': args, 'sys': SimpleNamespace(argv=['launcher.py', '--port', '51888']),
                 'BASE_DIR': str(self.checkout), 'subprocess': subprocess,
                 'get_localrss_bundle_dir': lambda: 'bundle', 'get_localrss_data_dir': lambda: self.database}
        exec(compile(ast.Module(body=[main], type_ignores=[]), 'launcher.py', 'exec'), scope)
        with patch.dict('sys.modules', {'localrss_source_runtime': runtime}), patch.object(runtime, 'source_relaunch', return_value=0) as relaunch:
            with self.assertRaises(SystemExit) as result:
                scope['main']()
            self.assertEqual(result.exception.code, 0)
            relaunch.assert_called_once_with(str(self.checkout), self.venv, ['--port', '51888'])
        args.setup_localrss = True
        with patch.dict('sys.modules', {'localrss_source_runtime': runtime}), patch.object(runtime, 'setup_runtime', return_value=self.python) as setup:
            scope['main']()
            setup.assert_called_once_with(str(self.checkout), self.venv)
        scope['sys'].frozen = True
        with patch.dict('sys.modules', {'localrss_source_runtime': runtime}), patch.object(runtime, 'setup_runtime') as setup:
            with self.assertRaises(SystemExit):
                scope['main']()
            setup.assert_not_called()


if __name__ == '__main__':
    unittest.main()
