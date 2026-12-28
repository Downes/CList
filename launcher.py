#!/usr/bin/env python3
"""
CList desktop launcher — stdlib only.

Starts a local HTTP server on a random port bound to 127.0.0.1, opens
CList in the default browser, and proxies OAuth token exchanges and kvstore
API calls so no CORS configuration is needed.

On Windows and macOS the launcher sets up a locally-trusted TLS certificate
(via bundled mkcert) on first run and serves over HTTPS. On Linux it falls
back to plain HTTP with instructions for manual cert setup.

Usage:
    python launcher.py [--kvstore URL]

Options:
    --kvstore URL   Base URL of the kvstore server to use.
                    Defaults to the CLIST_KVSTORE_URL environment variable,
                    or https://kvstore.mooc.ca if neither is set.

Build (run from the project root):
    Windows:  .\\build-windows.ps1
    macOS:    ./build-macos.sh
    Linux:    ./build-linux.sh
"""

import http.server
import gzip
import io
import functools
import threading
import webbrowser
import json
import base64
import urllib.request
import urllib.parse
import urllib.error
import ssl
import sys
import os
import platform
import subprocess
import shutil
import socket
import argparse
import time
import tempfile


# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

def parse_args():
    parser = argparse.ArgumentParser(description='CList desktop launcher')
    parser.add_argument('--kvstore', default=None, help='kvstore base URL')
    parser.add_argument('--check-local-hostname', action='store_true', help='check offline hostname mapping without making changes')
    parser.add_argument('--setup-local-hostname', action='store_true', help='one-time offline localhost.mooc.ca hosts setup (requests administrator permission)')
    parser.add_argument('--setup-local-hostname-worker', action='store_true', help=argparse.SUPPRESS)
    parser.add_argument('--check-localrss', action='store_true', help='check bundled dependencies without starting services')
    parser.add_argument('--setup-localrss', action='store_true', help='prepare the source-launch LocalRSS Python environment (downloads dependencies once)')
    parser.add_argument('--host', choices=('localhost', 'localhost.mooc.ca'), default='localhost', help='local browser hostname (ORCID: localhost.mooc.ca)')
    parser.add_argument('--port', type=int, default=None, help='override the fixed port')
    return parser.parse_args()


def get_base_dir():
    """Return the directory that contains the app files."""
    if getattr(sys, 'frozen', False):
        return sys._MEIPASS
    return os.path.dirname(os.path.abspath(__file__))


# Fixed port so localStorage (login state, tour flag, etc.) persists across restarts.
# Power users can override with --port.
DEFAULT_PORT = 51888
TLS_NAMES = ('localhost', 'localhost.mooc.ca', '127.0.0.1', '::1')


def is_clist_running(base_url):
    """Return True if CList is already serving at base_url."""
    ctx = None
    if base_url.startswith('https'):
        ctx = ssl.create_default_context()
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
    try:
        kwargs = {'timeout': 2}
        if ctx:
            kwargs['context'] = ctx
        with urllib.request.urlopen(base_url + '/runtime-config.js', **kwargs) as resp:
            return b'_launcherConfig' in resp.read(512)
    except Exception:
        return False


args     = parse_args()
BASE_DIR = get_base_dir()
PORT     = args.port if args.port else DEFAULT_PORT
BASE_URL = None  # set in main() after TLS detection

KVSTORE_URL = (
    args.kvstore
    or os.environ.get('CLIST_KVSTORE_URL')
    or 'https://kvstore.mooc.ca'
)

KVSTORE_PREFIX = '/kvstore-api'

# Generic same-origin relay: /proxy/<base64url-encoded-origin>/<rest>. Unlike
# KVSTORE_PREFIX (one fixed upstream), the target here is whatever origin the
# JS side encodes into the URL -- lets any account (e.g. LocalRSS) fall back
# to any remote server the user has configured, not just a built-in default.
PROXY_PREFIX = '/proxy'


def _decode_proxy_origin(encoded):
    padding = '=' * (-len(encoded) % 4)
    return base64.urlsafe_b64decode(encoded + padding).decode()


# ---------------------------------------------------------------------------
# TLS setup (Windows and macOS only; Linux gets plain HTTP with instructions)
# ---------------------------------------------------------------------------

def get_certs_dir():
    """Return the platform-appropriate user data directory for TLS certs."""
    system = platform.system()
    if system == 'Windows':
        base = os.environ.get('APPDATA', os.path.expanduser('~'))
        return os.path.join(base, 'CList', 'certs')
    elif system == 'Darwin':
        return os.path.join(
            os.path.expanduser('~'), 'Library', 'Application Support', 'CList', 'certs'
        )
    else:
        xdg = os.environ.get('XDG_CONFIG_HOME', os.path.expanduser('~/.config'))
        return os.path.join(xdg, 'clist', 'certs')


# ---------------------------------------------------------------------------
# Bundled LocalRSS backend ("CList + LocalRSS" builds only; see --with-localrss
# in build-linux.sh / build-macos.sh / build-windows.ps1)
# ---------------------------------------------------------------------------

LOCALRSS_PORT = 8787


def get_localrss_bundle_dir():
    """Return the vendored LocalRSS source directory if this build includes
    one, else None. Plain CList builds never have localrss_bundled/, so this
    doubles as the bundle-marker check."""
    candidate = os.path.join(BASE_DIR, 'localrss_bundled')
    if os.path.isfile(os.path.join(candidate, 'app.py')):
        return candidate
    return None


def get_localrss_data_dir():
    """Return the platform-appropriate user data directory for the bundled
    LocalRSS database, mirroring get_certs_dir()."""
    system = platform.system()
    if system == 'Windows':
        base = os.environ.get('APPDATA', os.path.expanduser('~'))
        return os.path.join(base, 'CList', 'localrss')
    elif system == 'Darwin':
        return os.path.join(
            os.path.expanduser('~'), 'Library', 'Application Support', 'CList', 'localrss'
        )
    else:
        xdg = os.environ.get('XDG_DATA_HOME', os.path.expanduser('~/.local/share'))
        return os.path.join(xdg, 'clist', 'localrss')


def _is_port_open(host, port):
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.settimeout(0.5)
    try:
        return sock.connect_ex((host, port)) == 0
    finally:
        sock.close()


def maybe_start_bundled_localrss():
    """If this is a "CList + LocalRSS" build and nothing is already
    listening on LOCALRSS_PORT, start the bundled backend in a background
    thread. CList's own local-instance probe (js/services/localrss/localrss.js) then finds and
    prefers it automatically -- no further wiring needed on the JS side.
    Silently skips (with a log line) if the bundle isn't present, something
    else already owns the port, or the backend fails to load."""
    bundle_dir = get_localrss_bundle_dir()
    if not bundle_dir:
        return

    if _is_port_open('127.0.0.1', LOCALRSS_PORT):
        print(f'LocalRSS: something is already listening on port {LOCALRSS_PORT}; not starting the bundled instance.')
        return

    data_dir = get_localrss_data_dir()
    try:
        os.makedirs(data_dir, exist_ok=True)
    except OSError as e:
        print(f'LocalRSS: could not create data directory {data_dir}: {e}', file=sys.stderr)
        return
    os.environ.setdefault('RSS_DB', os.path.join(data_dir, 'global.db'))

    try:
        import importlib.util
        sys.path.insert(0, bundle_dir)
        spec = importlib.util.spec_from_file_location(
            'clist_bundled_localrss', os.path.join(bundle_dir, 'app.py')
        )
        localrss_module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(localrss_module)
    except Exception as e:
        print(f'LocalRSS: failed to load bundled backend, skipping ({e})', file=sys.stderr)
        if isinstance(e, ImportError) and not getattr(sys, 'frozen', False):
            command_prefix = '& ' if platform.system() == 'Windows' else ''
            print(f'Prepare the dedicated source runtime with: {command_prefix}"{sys.executable}" "{os.path.join(BASE_DIR, "launcher.py")}" --setup-localrss', file=sys.stderr)
        return

    try:
        imported = localrss_module.import_default_opml_if_needed(
            os.path.join(bundle_dir, 'feeds.opml')
        )
        if imported:
            print(f'LocalRSS: imported {imported} feeds from the bundled feeds.opml (empty DB).')
    except Exception as e:
        print(f'LocalRSS: could not import default feeds.opml: {e}', file=sys.stderr)

    def runner():
        try:
            localrss_module.app.run(host='127.0.0.1', port=LOCALRSS_PORT, debug=False, threaded=True)
        except Exception as e:
            print(f'LocalRSS: bundled backend crashed: {e}', file=sys.stderr)

    threading.Thread(target=runner, daemon=True).start()
    print(f'LocalRSS: starting bundled backend on http://127.0.0.1:{LOCALRSS_PORT}')


def get_mkcert_exe():
    """Find mkcert: bundled in the PyInstaller package, or on system PATH."""
    if getattr(sys, 'frozen', False):
        system = platform.system()
        name   = 'mkcert.exe' if system == 'Windows' else 'mkcert-darwin'
        path   = os.path.join(sys._MEIPASS, 'tools', name)
        if os.path.exists(path):
            return path
    return shutil.which('mkcert')


def _install_ca_firefox_windows(mkcert_exe):
    """
    Add the mkcert CA to every Firefox profile on Windows.

    The prebuilt mkcert Windows binary lacks built-in Firefox/NSS support, so
    we locate Firefox's own certutil.exe and drive it directly.
    """
    firefox_dirs = [
        r'C:\Program Files\Mozilla Firefox',
        r'C:\Program Files (x86)\Mozilla Firefox',
    ]
    certutil = next(
        (os.path.join(d, 'certutil.exe') for d in firefox_dirs
         if os.path.exists(os.path.join(d, 'certutil.exe'))),
        None
    )
    if not certutil:
        return

    result = subprocess.run([mkcert_exe, '-CAROOT'], capture_output=True, text=True)
    if result.returncode != 0:
        return
    ca_cert = os.path.join(result.stdout.strip(), 'rootCA.pem')
    if not os.path.exists(ca_cert):
        return

    profiles_base = os.path.join(
        os.environ.get('APPDATA', ''), 'Mozilla', 'Firefox', 'Profiles'
    )
    if not os.path.isdir(profiles_base):
        return

    for profile in os.listdir(profiles_base):
        profile_path = os.path.join(profiles_base, profile)
        if os.path.isdir(profile_path):
            subprocess.run([
                certutil, '-A',
                '-n', 'CList Local CA',
                '-t', 'CT,,',
                '-i', ca_cert,
                '-d', 'sql:' + profile_path,
            ], capture_output=True)


def setup_tls(certs_dir):
    """
    Generate TLS certs using mkcert on first run.
    Returns (certfile, keyfile) on success, or None on failure/Linux.
    """
    system = platform.system()
    if system == 'Linux':
        return None

    mkcert = get_mkcert_exe()
    if not mkcert:
        return None

    os.makedirs(certs_dir, exist_ok=True)
    certfile = os.path.join(certs_dir, 'localhost.pem')
    keyfile  = os.path.join(certs_dir, 'localhost-key.pem')

    if system == 'Darwin':
        os.chmod(mkcert, 0o755)

    # Install the local CA into the system trust store.
    # On Windows this writes to CURRENT_USER\Root (no admin needed).
    # On macOS this pops the standard keychain password dialog.
    result = subprocess.run([mkcert, '-install'], capture_output=True)
    if result.returncode != 0:
        return None

    # Windows: also import into Firefox, which the prebuilt binary can't do itself.
    if system == 'Windows':
        _install_ca_firefox_windows(mkcert)

    # Stage and validate before touching an existing certificate/key pair.
    with tempfile.TemporaryDirectory(prefix='clist-tls-', dir=certs_dir) as staged:
        next_cert = os.path.join(staged, 'localhost.pem')
        next_key = os.path.join(staged, 'localhost-key.pem')
        result = subprocess.run([
            mkcert, '-cert-file', next_cert, '-key-file', next_key, *TLS_NAMES,
        ], capture_output=True)
        if result.returncode != 0 or not certificate_covers(next_cert, next_key):
            return None
        backups = []
        try:
            for destination in (certfile, keyfile):
                backup = destination + '.previous'
                exists = os.path.exists(destination)
                if exists:
                    shutil.copy2(destination, backup)
                backups.append((destination, backup, exists))
            os.replace(next_cert, certfile)
            os.replace(next_key, keyfile)
        except OSError:
            for destination, backup, existed in backups:
                if existed:
                    shutil.copy2(backup, destination)
                elif os.path.exists(destination):
                    os.remove(destination)
            raise
    return certfile, keyfile


def certificate_covers(certfile, keyfile, hosts=('localhost', 'localhost.mooc.ca')):
    """Inspect SAN/expiry and load the pair without contacting a server or CA.

    CPython's bundled SSL decoder avoids a new certificate parsing dependency.
    Trust is still checked by the browser; this is not a trust-store validation.
    """
    try:
        cert = ssl._ssl._test_decode_cert(certfile)
        names = {value for kind, value in cert.get('subjectAltName', ()) if kind == 'DNS'}
        if not set(hosts).issubset(names):
            return False
        now = time.time()
        if ssl.cert_time_to_seconds(cert['notAfter']) <= now + 86400:
            return False
        if ssl.cert_time_to_seconds(cert['notBefore']) > now:
            return False
        ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER).load_cert_chain(certfile, keyfile)
        return True
    except (OSError, ValueError, KeyError, ssl.SSLError):
        return False


def get_or_create_certs():
    """
    Return (certfile, keyfile) for TLS, running first-run setup if needed.
    Returns None on Linux or if setup fails.
    """
    certs_dir = get_certs_dir()
    certfile  = os.path.join(certs_dir, 'localhost.pem')
    keyfile   = os.path.join(certs_dir, 'localhost-key.pem')

    if certificate_covers(certfile, keyfile):
        return certfile, keyfile
    try:
        result = setup_tls(certs_dir)
        if result:
            return result
    except OSError as error:
        print(f'Could not update the local CList certificate: {error}', file=sys.stderr)
    # Keep an existing usable localhost installation running after an upgrade failure.
    if certificate_covers(certfile, keyfile, ('localhost',)):
        print('Certificate update unavailable. localhost.mooc.ca requires a new certificate; '
              'the existing localhost certificate is retained.', file=sys.stderr)
        return certfile, keyfile
    return None


def print_linux_tls_instructions():
    certs_dir = get_certs_dir()
    certfile  = os.path.join(certs_dir, 'localhost.pem')
    keyfile   = os.path.join(certs_dir, 'localhost-key.pem')
    print('Running over HTTP (no TLS certs found).')
    print('To enable HTTPS and unlock providers that require it (e.g. WordPress):')
    print('  1. Install mkcert: https://github.com/FiloSottile/mkcert#installation')
    print('  2. mkcert -install')
    print(f'  3. mkcert -cert-file "{certfile}" -key-file "{keyfile}" localhost localhost.mooc.ca 127.0.0.1 ::1')
    print('  4. Relaunch CList.')


# ---------------------------------------------------------------------------
# Request handler
# ---------------------------------------------------------------------------

class CListServer(http.server.ThreadingHTTPServer):
    # Browsers load many assets concurrently and may pre-open idle connections.
    # A single connection must not block all other assets or proxy requests.
    daemon_threads = True
    allow_reuse_address = True
    request_queue_size = 128


class CListHandler(http.server.SimpleHTTPRequestHandler):
    # Static and proxy responses below are length-delimited. Reuse connections
    # instead of repeating a TCP/TLS handshake for every startup script.
    protocol_version = 'HTTP/1.1'
    timeout = 15

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    @staticmethod
    @functools.lru_cache(maxsize=64)
    def _gzip_static(path, modified_ns, size):
        # Stat fields invalidate cached representations after local edits.
        with open(path, 'rb') as source:
            return gzip.compress(source.read(), compresslevel=6, mtime=0)

    def send_head(self):
        self._static_encoding_vary = False
        path = self.translate_path(self.path)
        extension = os.path.splitext(path)[1].lower()
        if (extension not in ('.js', '.css', '.html', '.svg', '.json', '.txt', '.md')
                or not os.path.isfile(path)):
            return super().send_head()
        self._static_encoding_vary = True
        # Explicit gzip;q=0 overrides wildcard. Bad weights are treated as refusal.
        accepted = {}
        for item in self.headers.get('Accept-Encoding', '').lower().split(','):
            parts = [part.strip() for part in item.split(';')]
            if not parts[0]:
                continue
            quality = 1.0
            for parameter in parts[1:]:
                if parameter.startswith('q='):
                    try:
                        quality = float(parameter[2:])
                        if not 0 <= quality <= 1:
                            quality = 0
                    except ValueError:
                        quality = 0
            accepted[parts[0]] = quality
        quality = accepted.get('gzip', accepted.get('*', 0))
        # Conditional/range requests retain the standard handler's semantics.
        if (quality <= 0 or self.headers.get('Range')
                or self.headers.get('If-Modified-Since')):
            return super().send_head()
        try:
            stat = os.stat(path)
            if stat.st_size < 1024 or stat.st_size > 8 * 1024 * 1024:
                return super().send_head()
            body = self._gzip_static(path, stat.st_mtime_ns, stat.st_size)
        except OSError:
            return super().send_head()
        self.send_response(200)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Content-Encoding', 'gzip')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Last-Modified', self.date_time_string(stat.st_mtime))
        self.end_headers()
        return io.BytesIO(body)

    def end_headers(self):
        # Every response from this server is either dynamic or served fresh from
        # the running build's own bundled files -- never let the browser cache any
        # of it across launches. Static files (index.html, js/*.js, ...) go through
        # SimpleHTTPRequestHandler's default do_GET(), which otherwise sets no
        # Cache-Control at all, letting a browser reuse a previous install's cached
        # copy on the same fixed port and silently run stale JS (e.g. a cached
        # kvstore.js from before js/services/localrss/localrss.js existed).
        self.send_header('Cache-Control', 'no-store')
        if getattr(self, '_static_encoding_vary', False):
            self.send_header('Vary', 'Accept-Encoding')
        super().end_headers()

    def handle_one_request(self):
        self._static_encoding_vary = False
        return super().handle_one_request()

    def do_GET(self):
        path = self.path.split('?')[0]
        if path == '/runtime-config.js':
            self._serve_runtime_config()
        elif path.startswith(KVSTORE_PREFIX + '/') or path == KVSTORE_PREFIX:
            self._handle_kvstore_proxy()
        elif path.startswith(PROXY_PREFIX + '/') or path == PROXY_PREFIX:
            self._handle_generic_proxy()
        else:
            super().do_GET()

    def do_POST(self):
        path = self.path.split('?')[0]
        if path == '/oauth/token':
            self._handle_token_exchange()
        elif path.startswith(KVSTORE_PREFIX + '/') or path == KVSTORE_PREFIX:
            self._handle_kvstore_proxy()
        elif path.startswith(PROXY_PREFIX + '/') or path == PROXY_PREFIX:
            self._handle_generic_proxy()
        else:
            self.send_error(404, 'Not found')

    def _route_proxy_request(self):
        path = self.path.split('?')[0]
        if path.startswith(KVSTORE_PREFIX + '/') or path == KVSTORE_PREFIX:
            self._handle_kvstore_proxy()
        elif path.startswith(PROXY_PREFIX + '/') or path == PROXY_PREFIX:
            self._handle_generic_proxy()
        else:
            self.send_error(404, 'Not found')

    # Both proxy transports already forward self.command and the captured body.
    # HTTPServer dispatch needs each supported verb registered explicitly.
    do_PUT = _route_proxy_request
    do_PATCH = _route_proxy_request
    do_DELETE = _route_proxy_request
    do_OPTIONS = _route_proxy_request

    def _serve_runtime_config(self):
        """Return a JS snippet that sets window._launcherConfig and installs a kvstore fetch proxy."""
        proxy_path = json.dumps(KVSTORE_PREFIX)
        js = (
            f'window._launcherConfig = {{'
            f' kvstoreUrl: {json.dumps(KVSTORE_URL)},'
            f' port: {PORT},'
            # proxyBase: generic same-origin relay for any remote service (e.g. a
            # LocalRSS account's serviceUrl) -- see js/services/localrss/localrss.js and PROXY_PREFIX.
            f' proxyBase: window.location.origin + {json.dumps(PROXY_PREFIX)}'
            f' }};\n'
            # Monkey-patch window.fetch to intercept kvstore calls and route them through
            # the local proxy, avoiding CORS restrictions without touching any call sites.
            # X-Kvstore-Target tells the proxy which upstream to forward to, so server-
            # switching (flaskSiteUrl changing at runtime) is transparently picked up.
            #
            # RISKS TO KNOW ABOUT:
            # 1. Fragile global: the patch references window.CList.config.flaskSiteUrl by
            #    path. If that path is ever renamed or restructured, the proxy silently
            #    stops working with no error.
            # 2. JS in a Python string: hard to syntax-highlight, read, or test. If this
            #    logic grows, extract it into js/launcher-proxy.js and have runtime-config.js
            #    activate it by checking window._launcherConfig.
            '(function(){\n'
            f'  var _proxy=window.location.origin+{proxy_path};\n'
            '  var _real=window.fetch.bind(window);\n'
            '  window.fetch=function fetchWithKvstoreProxy(input,init){\n'
            '    try{\n'
            '      var url=typeof input==="string"?input:(input instanceof Request?input.url:String(input));\n'
            '      var cfgUrl=window.CList&&window.CList.config&&window.CList.config.flaskSiteUrl;\n'
            '      var up=typeof cfgUrl==="string"&&cfgUrl.startsWith("http")?cfgUrl:null;\n'
            '      if(up&&(url.startsWith(up+"/")||url===up)){\n'
            '        var hdrs=new Headers((init&&init.headers)||{});\n'
            '        hdrs.set("X-Kvstore-Target",up);\n'
            '        return _real(_proxy+url.slice(up.length),Object.assign({},init,{headers:hdrs}));\n'
            '      }\n'
            '    }catch(_){}\n'
            '    return _real(input,init);\n'
            '  };\n'
            '})();\n'
        )
        content = js.encode()
        self.send_response(200)
        self.send_header('Content-Type', 'application/javascript')
        self.send_header('Content-Length', str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def _handle_token_exchange(self):
        """
        Proxy the OAuth authorization-code → token exchange.

        The browser cannot POST directly to Mastodon's token endpoint because
        Mastodon does not send CORS headers for cross-origin token requests.
        This endpoint receives the exchange parameters as JSON and forwards
        them to the provider as application/x-www-form-urlencoded, returning
        the provider's JSON response verbatim.
        """
        try:
            length   = int(self.headers.get('Content-Length', 0))
            body     = self.rfile.read(length)
            params   = json.loads(body)

            token_url = params['instanceUrl'] + params['tokenPath']
            post_fields = {
                'grant_type':   'authorization_code',
                'code':         params['code'],
                'redirect_uri': params['redirectUri'],
                'client_id':    params['clientId'],
            }
            if params.get('clientSecret'):
                post_fields['client_secret'] = params['clientSecret']
            if params.get('codeVerifier'):
                post_fields['code_verifier'] = params['codeVerifier']

            post_data = urllib.parse.urlencode(post_fields).encode()
            req = urllib.request.Request(
                token_url,
                data=post_data,
                headers={'Content-Type': 'application/x-www-form-urlencoded'},
            )
            with urllib.request.urlopen(req, timeout=15) as resp:
                resp_body = resp.read()

            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(resp_body)))
            self.end_headers()
            self.wfile.write(resp_body)

        except urllib.error.HTTPError as e:
            resp_body = e.read()
            self.send_response(e.code)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(resp_body)))
            self.end_headers()
            self.wfile.write(resp_body)

        except Exception as e:
            error_body = json.dumps({'error': str(e)}).encode()
            self.send_response(500)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(error_body)))
            self.end_headers()
            self.wfile.write(error_body)

    def _handle_kvstore_proxy(self):
        """
        Proxy all kvstore API requests to the upstream kvstore server.

        The browser talks to BASE_URL/kvstore-api/... (same origin, so no CORS
        restriction), and the launcher forwards each request to KVSTORE_URL/...
        server-side where CORS does not apply.
        """
        # X-Kvstore-Target lets the JS tell us which upstream to forward to,
        # so the user can switch kvstore servers without bypassing the proxy.
        upstream   = self.headers.get('X-Kvstore-Target', '').strip() or KVSTORE_URL
        tail       = self.path[len(KVSTORE_PREFIX):]
        target_url = upstream + tail

        length = int(self.headers.get('Content-Length', 0))
        body   = self.rfile.read(length) if length > 0 else None

        forward_headers = {}
        for h in ('Authorization', 'Content-Type'):
            v = self.headers.get(h)
            if v:
                forward_headers[h] = v
        # X-Kvstore-Target is consumed here — not forwarded to the upstream server

        req = urllib.request.Request(
            target_url,
            data=body,
            headers=forward_headers,
            method=self.command,
        )
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                resp_body    = resp.read()
                content_type = resp.headers.get('Content-Type', 'application/json')
            self.send_response(200)
            self.send_header('Content-Type', content_type)
            self.send_header('Content-Length', str(len(resp_body)))
            self.end_headers()
            self.wfile.write(resp_body)

        except urllib.error.HTTPError as e:
            resp_body = e.read()
            self.send_response(e.code)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(resp_body)))
            self.end_headers()
            self.wfile.write(resp_body)

        except Exception as e:
            error_body = json.dumps({'error': str(e)}).encode()
            self.send_response(500)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(error_body)))
            self.end_headers()
            self.wfile.write(error_body)

    def _handle_generic_proxy(self):
        """
        Proxy a request to an arbitrary origin encoded in the URL path.

        Path shape: /proxy/<base64url-encoded-origin>/<rest...>. The browser
        talks to BASE_URL/proxy/... (same origin, so no CORS preflight), and
        the launcher forwards the request to the decoded origin server-side,
        where CORS does not apply. Unlike _handle_kvstore_proxy, the target
        isn't fixed at launch time -- it comes from the request itself, so
        any account can fall back to any remote server the user configured.
        """
        tail = self.path[len(PROXY_PREFIX) + 1:]  # strip leading "proxy/"
        encoded_origin, _, rest = tail.partition('/')

        try:
            origin = _decode_proxy_origin(encoded_origin)
        except Exception:
            self.send_error(400, 'Bad proxy target encoding')
            return

        parsed = urllib.parse.urlparse(origin)
        if parsed.scheme not in ('http', 'https') or not parsed.netloc or parsed.path:
            self.send_error(400, 'Bad proxy target')
            return

        target_url = origin.rstrip('/') + '/' + rest if rest else origin

        length = int(self.headers.get('Content-Length', 0))
        body   = self.rfile.read(length) if length > 0 else None

        forward_headers = {}
        for h in ('Authorization', 'Content-Type', 'X-Kvstore-Url'):
            v = self.headers.get(h)
            if v:
                forward_headers[h] = v

        req = urllib.request.Request(
            target_url,
            data=body,
            headers=forward_headers,
            method=self.command,
        )
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                resp_body    = resp.read()
                content_type = resp.headers.get('Content-Type', 'application/json')
            self.send_response(200)
            self.send_header('Content-Type', content_type)
            self.send_header('Content-Length', str(len(resp_body)))
            self.end_headers()
            self.wfile.write(resp_body)

        except urllib.error.HTTPError as e:
            resp_body = e.read()
            self.send_response(e.code)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(resp_body)))
            self.end_headers()
            self.wfile.write(resp_body)

        except Exception as e:
            error_body = json.dumps({'error': str(e)}).encode()
            self.send_response(500)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(error_body)))
            self.end_headers()
            self.wfile.write(error_body)

    def log_message(self, format, *args):
        pass  # suppress per-request logging to keep the console clean


# ---------------------------------------------------------------------------
# Server startup
# ---------------------------------------------------------------------------

def wait_for_server(url, timeout=5.0):
    """Poll until the server is accepting connections."""
    deadline = time.time() + timeout
    ctx = None
    if url.startswith('https'):
        ctx = ssl.create_default_context()
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
    while time.time() < deadline:
        try:
            kwargs = {'timeout': 1}
            if ctx:
                kwargs['context'] = ctx
            urllib.request.urlopen(url + '/runtime-config.js', **kwargs)
            return True
        except Exception:
            time.sleep(0.05)
    return False


def desktop_base_url(certs, host, port):
    """Never open the ORCID hostname with an invalid/missing certificate."""
    if certs:
        if not certificate_covers(*certs, (host,)):
            raise RuntimeError('The local certificate does not cover ' + host +
                               '. Retry certificate setup or launch with --host localhost.')
        return f'https://{host}:{port}'
    if host != 'localhost':
        raise RuntimeError('localhost.mooc.ca requires a trusted local certificate. '
                           'Certificate setup failed; HTTPS has not been downgraded.')
    return f'http://localhost:{port}'


def main():
    global BASE_URL

    if args.setup_local_hostname or args.setup_local_hostname_worker:
        from desktop_hosts import run_setup
        raise SystemExit(run_setup(worker=args.setup_local_hostname_worker))

    if args.check_local_hostname:
        from desktop_hosts import mapping_status, system_hosts_path
        raise SystemExit(0 if mapping_status(system_hosts_path().read_bytes()) else 1)

    # Source checkouts can use a verified, dedicated Python environment without
    # editing shortcuts or installing anything during ordinary startup. The
    # packaged executables always use their own bundled dependencies.
    frozen = getattr(sys, 'frozen', False)
    if args.setup_localrss:
        if frozen or not get_localrss_bundle_dir():
            raise SystemExit('--setup-localrss is only for source checkouts with LocalRSS.')
        from localrss_source_runtime import runtime_directory, setup_runtime
        try:
            runtime = setup_runtime(BASE_DIR, runtime_directory(BASE_DIR, get_localrss_data_dir()))
            print(f'LocalRSS source runtime ready: {runtime}')
        except (OSError, subprocess.CalledProcessError, RuntimeError) as error:
            raise SystemExit(f'LocalRSS setup failed: {error}. No runtime was marked ready.')
        return
    if not frozen and get_localrss_bundle_dir():
        from localrss_source_runtime import runtime_directory, source_relaunch
        runtime = runtime_directory(BASE_DIR, get_localrss_data_dir())
        try:
            code = source_relaunch(BASE_DIR, runtime, sys.argv[1:])
        except OSError as error:
            print(f'LocalRSS: could not launch prepared source runtime: {error}', file=sys.stderr)
        else:
            if code is not None:
                raise SystemExit(code)

    if args.check_localrss:
        from localrss_bundle import check_localrss_bundle
        check_localrss_bundle(BASE_DIR)
        return

    # Determine TLS availability and set BASE_URL accordingly.
    certs = get_or_create_certs()
    BASE_URL = desktop_base_url(certs, args.host, PORT)
    if certs:
        certfile, keyfile = certs
    else:
        certfile = keyfile = None
        if platform.system() == 'Linux':
            print_linux_tls_instructions()

    try:
        server = CListServer(('127.0.0.1', PORT), CListHandler)
    except OSError:
        # Port already in use — check if it's an existing CList instance.
        if is_clist_running(BASE_URL):
            print(f'CList is already running at {BASE_URL} — opening browser.')
            if sys.stdout:
                sys.stdout.flush()
            webbrowser.open(BASE_URL)
            return
        print(f'Port {PORT} is in use by another application.')
        print('CList uses a fixed port so your login state is remembered across restarts.')
        print(f'Please free port {PORT} and try again, or use --port to override.')
        if sys.stdout:
            sys.stdout.flush()
        sys.exit(1)

    server.allow_reuse_address = True

    if certfile and keyfile:
        ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        ctx.load_cert_chain(certfile, keyfile)
        server.socket = ctx.wrap_socket(server.socket, server_side=True)

    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()

    maybe_start_bundled_localrss()

    if not wait_for_server(BASE_URL):
        if sys.stderr:
            print('Warning: server did not start within 5 seconds', file=sys.stderr)

    port_file = os.path.join(BASE_DIR, '.launcher-port')
    with open(port_file, 'w') as f:
        f.write(str(PORT))

    print(f'CList running at {BASE_URL}')
    print(f'kvstore: {KVSTORE_URL}')
    print('Press Ctrl+C to stop.')
    if sys.stdout:
        sys.stdout.flush()

    webbrowser.open(BASE_URL)

    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print('\nShutting down.')
        server.shutdown()


if __name__ == '__main__':
    main()
