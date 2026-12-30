// Checks that CList reads a DID verification method's Ed25519 key the same way
// whether kvstore publishes it as JsonWebKey2020 (publicKeyJwk) or Multikey
// (publicKeyMultibase), and rejects anything else (service-authentication §7.5).
const test=require('node:test'),assert=require('node:assert/strict');
const {didMethodPublicKeyJwk}=require('./helpers/did-method-key.cjs');

// Appendix A survey gen-0 key: its did:key suffix and the matching JWK x value
const MULTIBASE='z6MkqwMZbqxJE3sYKR6B6UUVJzL6JiUQ2c3pvxu7si3JCAc1';
const X='qqMOsmjMEuUJOIleaR2VLTQ9PyeZKv_1cfAnju_uFno';

test('Multikey method decodes to the same public JWK',()=>{
 assert.deepEqual({...didMethodPublicKeyJwk({type:'Multikey',publicKeyMultibase:MULTIBASE})},{kty:'OKP',crv:'Ed25519',x:X});
});

test('JsonWebKey2020 method passes its JWK through unchanged',()=>{
 const jwk={kty:'OKP',crv:'Ed25519',x:X};
 assert.equal(didMethodPublicKeyJwk({type:'JsonWebKey2020',publicKeyJwk:jwk}),jwk);
});

test('malformed or unsupported methods return undefined',()=>{
 const bad=[
  undefined,
  {},
  {type:'Ed25519VerificationKey2020',publicKeyMultibase:MULTIBASE},  // wrong type
  {type:'Multikey',publicKeyMultibase:'u'+MULTIBASE.slice(1)},       // not base58btc
  {type:'Multikey',publicKeyMultibase:MULTIBASE.slice(0,-2)},        // wrong length
  {type:'Multikey',publicKeyMultibase:MULTIBASE.slice(0,-1)+'0'},    // '0' is outside base58
  {type:'Multikey',publicKeyMultibase:'zDnaerDaTF5BXEavCrfRZEk316dpbLsfPDZ3WJ5hRTPFU2169'}, // P-256 key (35 bytes)
  {type:'Multikey',publicKeyMultibase:'z6LSoAGgXuWiyy6pJJdEwZ2bnUzaLHjfKKyd7vhsXtiozKbP'},  // same bytes, x25519-pub multicodec
  {type:'Multikey',publicKeyMultibase:42},
 ];
 for(const method of bad)assert.equal(didMethodPublicKeyJwk(method),undefined,JSON.stringify(method));
});
