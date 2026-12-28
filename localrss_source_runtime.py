"""Explicit source-only LocalRSS environment setup; normal launch is offline."""
import hashlib
import os
from pathlib import Path
import subprocess
import sys
import venv


def runtime_directory(base_dir, localrss_data_dir):
    """Keep packages outside the HTTP document root and separate from the DB."""
    checkout = os.path.normcase(str(Path(base_dir).resolve()))
    suffix = hashlib.sha256(checkout.encode('utf-8')).hexdigest()[:20]
    return Path(localrss_data_dir).parent / 'localrss-source-python' / suffix


def requirements_digest(base_dir):
    return hashlib.sha256((Path(base_dir) / 'requirements-localrss.txt').read_bytes()).hexdigest()


def runtime_python(runtime_dir):
    return Path(runtime_dir) / ('Scripts/python.exe' if os.name == 'nt' else 'bin/python')


def is_runtime_current(runtime_dir):
    return Path(sys.prefix).resolve() == Path(runtime_dir).resolve()


def ready_runtime(base_dir, runtime_dir):
    """Only select an environment whose explicit setup finished successfully."""
    runtime_dir = Path(runtime_dir)
    python = runtime_python(runtime_dir)
    try:
        if python.is_file() and (runtime_dir / 'clist-requirements.sha256').read_text(
                encoding='utf-8').strip() == requirements_digest(base_dir):
            return python
    except OSError:
        pass
    return None


def setup_runtime(base_dir, runtime_dir):
    """Install into a per-user venv, never the global interpreter or the served tree."""
    base_dir, runtime_dir = Path(base_dir), Path(runtime_dir)
    requirements = base_dir / 'requirements-localrss.txt'
    digest = requirements_digest(base_dir)
    marker = runtime_dir / 'clist-requirements.sha256'
    # Invalidate readiness before installing; a partial or failed setup cannot
    # silently become the selected interpreter on the next normal launch.
    marker.unlink(missing_ok=True)
    if not runtime_python(runtime_dir).is_file():
        venv.EnvBuilder(with_pip=True).create(runtime_dir)
    python = str(runtime_python(runtime_dir))
    subprocess.run([python, '-m', 'pip', 'install', '-r', str(requirements)], check=True)
    subprocess.run([python, str(base_dir / 'localrss_bundle.py')], check=True)
    if requirements_digest(base_dir) != digest:
        raise RuntimeError('LocalRSS requirements changed during setup. Run setup again.')
    temporary = marker.with_suffix('.tmp')
    temporary.write_text(digest + '\n', encoding='utf-8', newline='\n')
    temporary.replace(marker)
    return Path(python)


def source_relaunch(base_dir, runtime_dir, argv):
    """Return the exit code of the prepared interpreter, or None to continue locally."""
    if is_runtime_current(runtime_dir):
        return None
    python = ready_runtime(base_dir, runtime_dir)
    if python is None:
        return None
    return subprocess.call([str(python), str(Path(base_dir) / 'launcher.py'), *argv])
