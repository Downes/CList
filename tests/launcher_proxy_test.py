"""Real loopback proxy requests to a disposable HTTP server, never live services."""
import ast
import base64
import functools
import gzip
import http.client
import http.server
import io
import json
import os
from pathlib import Path
import threading
import unittest
import urllib.request


class LauncherProxyTest(unittest.TestCase):
    def setUp(self):
        self.calls=[];self.upstream_status=200;owner=self
        class Upstream(http.server.BaseHTTPRequestHandler):
            def write(self):
                body=self.rfile.read(int(self.headers.get('Content-Length',0)))
                owner.calls.append((self.command,self.path,body,self.headers.get('Authorization'),self.headers.get('X-Kvstore-Target')))
                self.send_response(owner.upstream_status);self.send_header('Content-Type','application/json');self.send_header('Content-Length','11');self.end_headers();self.wfile.write(b'{"ok":true}')
            do_PUT=write
            do_PATCH=write
            def log_message(self,*args):pass
        self.upstream=http.server.ThreadingHTTPServer(('127.0.0.1',0),Upstream)
        self.upstream_thread=threading.Thread(target=self.upstream.serve_forever,daemon=True);self.upstream_thread.start()
        self.origin='http://127.0.0.1:'+str(self.upstream.server_port)
        source=Path('launcher.py').read_text(encoding='utf-8');tree=ast.parse(source)
        nodes=[n for n in tree.body if (isinstance(n,ast.ClassDef) and n.name in ('CListServer','CListHandler')) or (isinstance(n,ast.FunctionDef) and n.name=='_decode_proxy_origin')]
        scope={'http':__import__('http'),'gzip':gzip,'io':io,'os':os,'functools':functools,'json':json,'base64':base64,'urllib':__import__('urllib'),'BASE_DIR':str(Path('.').resolve()),'BASE_URL':'https://localhost:51888','PORT':51888,'KVSTORE_PREFIX':'/kvstore-api','PROXY_PREFIX':'/proxy','KVSTORE_URL':self.origin}
        exec(compile(ast.Module(body=nodes,type_ignores=[]),'launcher.py','exec'),scope)
        scope['CListHandler'].log_message=lambda *args: None
        self.server=scope['CListServer'](('127.0.0.1',0),scope['CListHandler'])
        self.worker=threading.Thread(target=self.server.serve_forever,daemon=True);self.worker.start()

    def tearDown(self):
        for server,thread in [(self.server,self.worker),(self.upstream,self.upstream_thread)]:
            server.shutdown();server.server_close();thread.join(2)

    def request(self,method,path):
        connection=http.client.HTTPConnection('127.0.0.1',self.server.server_port,timeout=5)
        try:
            connection.request(method,path,body=b'{"fixture":true}',headers={'Authorization':'Bearer fixture-token','Content-Type':'application/json','X-Kvstore-Target':self.origin})
            response=connection.getresponse();return response.status,response.read()
        finally:connection.close()

    def test_did_put_reaches_upstream_once_with_original_body_and_auth(self):
        status,body=self.request('PUT','/kvstore-api/auth/did')
        self.assertEqual(status,200);self.assertEqual(body,b'{"ok":true}')
        self.assertEqual(self.calls,[('PUT','/auth/did',b'{"fixture":true}','Bearer fixture-token',None)])

    def test_patch_uses_shared_generic_proxy_routing(self):
        encoded=base64.urlsafe_b64encode(self.origin.encode()).decode().rstrip('=')
        status,body=self.request('PATCH','/proxy/'+encoded+'/api/document')
        self.assertEqual(status,200);self.assertEqual(self.calls[0][:4],('PATCH','/api/document',b'{"fixture":true}','Bearer fixture-token'))

    def test_upstream_rejection_preserved_without_retry(self):
        self.upstream_status=409;status,body=self.request('PUT','/kvstore-api/auth/did')
        self.assertEqual(status,409);self.assertEqual(body,b'{"ok":true}');self.assertEqual(len(self.calls),1)

    def test_put_cannot_write_static_app_files(self):
        status,body=self.request('PUT','/index.html');self.assertEqual(status,404);self.assertEqual(self.calls,[])
