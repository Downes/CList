const test=require('node:test'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process'),vm=require('node:vm');
const generated=spawnSync('python',['-c',`import runpy,types,io
scope=runpy.run_path('launcher.py')
response=types.SimpleNamespace(wfile=io.BytesIO(),send_response=lambda *a: None,send_header=lambda *a: None,end_headers=lambda: None)
scope['CListHandler']._serve_runtime_config(response)
print(response.wfile.getvalue().decode())`],{encoding:'utf8'});
assert.equal(generated.status,0,generated.stderr);
for(const origin of ['https://localhost:51888','https://localhost.mooc.ca:51888','https://localhost.mooc.ca:51900']){
 test('generated runtime proxy stays on page origin '+origin,async()=>{
  const calls=[],window={location:{origin},CList:{config:{flaskSiteUrl:'https://kvstore.mooc.ca'}}};
  window.fetch=function(input,init){assert.equal(this,window,'native fetch Window receiver');calls.push({input,init});return Promise.resolve({ok:true});};
  vm.runInNewContext(generated.stdout,{window,Request,Headers});
  assert.equal(window._launcherConfig.proxyBase,origin+'/proxy');
  const body='fixture-login';await window.fetch('https://kvstore.mooc.ca/auth/login',{method:'POST',body,headers:{'Content-Type':'application/json'}});
  assert.equal(calls[0].input,origin+'/kvstore-api/auth/login');assert.equal(calls[0].init.body,body);assert.equal(calls[0].init.method,'POST');assert.equal(calls[0].init.headers.get('X-Kvstore-Target'),'https://kvstore.mooc.ca');
  window.CList.config.flaskSiteUrl='https://other-store.invalid';await window.fetch('https://other-store.invalid/auth/refresh',{method:'POST'});
  assert.equal(calls[1].input,origin+'/kvstore-api/auth/refresh');assert.equal(calls[1].init.headers.get('X-Kvstore-Target'),'https://other-store.invalid');
  await window.fetch('https://pub.orcid.org/v3.0/example/record');assert.equal(calls[2].input,'https://pub.orcid.org/v3.0/example/record');
 });
}
