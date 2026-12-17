"""One-time local hostname setup; stdlib only, never runs at ordinary startup."""
import ctypes
import datetime
import io
import os
from pathlib import Path
import platform
import shlex
import shutil
import subprocess
import sys
import uuid

HOSTNAME = 'localhost.mooc.ca'
ADDRESS = '127.0.0.1'
ENTRY = b'127.0.0.1 localhost.mooc.ca # CList offline hostname\n'


def system_hosts_path():
    if platform.system() == 'Windows':
        buffer = ctypes.create_unicode_buffer(32768)
        if not ctypes.windll.kernel32.GetWindowsDirectoryW(buffer, len(buffer)):
            raise OSError('Cannot locate the Windows directory.')
        return Path(buffer.value) / 'System32' / 'drivers' / 'etc' / 'hosts'
    return Path('/etc/hosts')


def mapping_status(data):
    """Inspect ASCII host tokens without decoding/rewriting other file contents."""
    addresses = []
    for line in data.removeprefix(b'\xef\xbb\xbf').splitlines():
        tokens = line.split(b'#', 1)[0].split()
        if len(tokens) > 1 and HOSTNAME.encode() in [name.lower() for name in tokens[1:]]:
            addresses.append(tokens[0])
    if any(address != ADDRESS.encode() for address in addresses):
        raise ValueError('A conflicting localhost.mooc.ca hosts entry already exists. '
                         'No changes made; review it with your administrator.')
    return bool(addresses)


def install_hosts_mapping(path=None):
    """Append exactly one mapping; keep the original inode, permissions and bytes.

    The optional path is for isolated tests; the launcher always uses the fixed
    OS path. A failed append is rolled back while the file remains locked.
    """
    path = Path(path) if path is not None else system_hosts_path()
    if path.is_symlink():
        raise ValueError('Hosts file is a symbolic link; manual administrator setup is required.')
    with path.open('r+b') as stream:
        if platform.system() == 'Windows':
            import msvcrt
            stream.seek(0)
            msvcrt.locking(stream.fileno(), msvcrt.LK_NBLCK, 1)
        else:
            import fcntl
            fcntl.flock(stream.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
        stream.seek(0)
        original = stream.read(4 * 1024 * 1024 + 1)
        if len(original) > 4 * 1024 * 1024:
            raise ValueError('Hosts file is too large for automatic setup.')
        if mapping_status(original):
            return {'status': 'present', 'path': str(path), 'backup': None}
        stamp = datetime.datetime.now().strftime('%Y%m%d-%H%M%S')
        backup = path.with_name(path.name + '.clist-' + stamp + '-' + uuid.uuid4().hex[:8] + '.bak')
        # Exclusive creation prevents replacement of an existing backup.
        with backup.open('xb') as saved:
            saved.write(original)
        os.chmod(backup, 0o600)
        addition = (b'' if not original or original.endswith(b'\n') else b'\n') + ENTRY
        try:
            stream.seek(0, io.SEEK_END)
            stream.write(addition)
            stream.flush()
            os.fsync(stream.fileno())
            stream.seek(0)
            if stream.read() != original + addition:
                raise OSError('Hosts file changed during setup; restoring the original.')
        except OSError:
            stream.seek(0)
            stream.write(original)
            stream.truncate()
            stream.flush()
            raise
    return {'status': 'added', 'path': str(path), 'backup': str(backup)}


def elevated():
    if platform.system() == 'Windows':
        return bool(ctypes.windll.shell32.IsUserAnAdmin())
    return os.geteuid() == 0


def worker_command():
    if getattr(sys, 'frozen', False):
        return [sys.executable, '--setup-local-hostname-worker']
    return [sys.executable, str(Path(__file__).resolve().with_name('launcher.py')),
            '--setup-local-hostname-worker']


def request_elevation():
    command = worker_command()
    system = platform.system()
    if system == 'Windows':
        # Quote PowerShell literals separately from the native Windows argument list.
        quote = lambda text: "'" + text.replace("'", "''") + "'"
        script = ("$ErrorActionPreference='Stop'; try { $p=Start-Process -Verb RunAs "
                  '-WindowStyle Hidden -Wait -PassThru -FilePath ' + quote(command[0]) +
                  ' -ArgumentList ' + quote(subprocess.list2cmdline(command[1:])) +
                  '; exit $p.ExitCode } catch { exit 1 }')
        powershell = Path(os.environ.get('SystemRoot', r'C:\Windows')) / 'System32' / 'WindowsPowerShell' / 'v1.0' / 'powershell.exe'
        return subprocess.run([str(powershell), '-NoProfile', '-NonInteractive', '-Command', script],
                              creationflags=subprocess.CREATE_NO_WINDOW).returncode
    if system == 'Darwin':
        import json
        script = 'do shell script ' + json.dumps(shlex.join(command), ensure_ascii=False) + ' with administrator privileges'
        return subprocess.run(['/usr/bin/osascript', '-e', script]).returncode
    pkexec = shutil.which('pkexec')
    if not pkexec:
        raise PermissionError('Run CList --setup-local-hostname with sudo or install pkexec for an authorization dialog.')
    return subprocess.run([pkexec, *command]).returncode


def setup_message(message, error=False, worker=False):
    output = sys.stderr if error else sys.stdout
    if output:
        print(message, file=output)
    if platform.system() == 'Windows' and (worker or getattr(sys, 'frozen', False)):
        ctypes.windll.user32.MessageBoxW(None, message, 'CList offline hostname', 0x10 if error else 0x40)
    elif platform.system() == 'Darwin' and getattr(sys, 'frozen', False):
        import json
        subprocess.run(['/usr/bin/osascript', '-e', 'display dialog ' + json.dumps(message, ensure_ascii=False) + ' buttons {"OK"} default button "OK"'])


def run_setup(worker=False):
    try:
        if not elevated():
            if worker:
                raise PermissionError('Administrator authorization was not granted.')
            status = request_elevation()
            if status:
                raise PermissionError('Hostname setup was cancelled or failed. No automatic retry. Run setup again when ready.')
            return 0
        result = install_hosts_mapping()
        if platform.system() == 'Windows':
            # A local resolver refresh, not a network query or DNS server change.
            subprocess.run([str(Path(os.environ['SystemRoot']) / 'System32' / 'ipconfig.exe'), '/flushdns'],
                           capture_output=True)
        message = 'Offline hostname ready: localhost.mooc.ca maps to 127.0.0.1.'
        if result['backup']:
            message += '\nPrevious hosts file backed up at ' + result['backup']
        setup_message(message, worker=worker)
        return 0
    except (OSError, ValueError) as error:
        setup_message(str(error), error=True, worker=worker)
        return 1
