// PageStore records which local session made a page (browsers share storage between
// accounts): an owner is stored on create, never replaced, and an ownerless page is
// claimed by whoever saves it next. Imports keep the owner they carry.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

function setup() {
    const records = new Map()
    const context = vm.createContext({ console, crypto: { randomUUID: () => 'uuid' }, structuredClone, Date })
    context.window = context
    context._pageStoreReadThenWrite = async (id, decide) => {
        const action = decide(records.has(id) ? structuredClone(records.get(id)) : null)
        if (action.write === 'put') records.set(id, structuredClone(action.record))
        return action.result
    }
    context._pageStoreGet = async id => records.get(id) || null
    context._pageStoreGetAll = async () => [...records.values()]
    vm.runInContext(fs.readFileSync('js/files/page-store.js', 'utf8'), context)
    return { store: context.CList.pageStore, records }
}
const alice = { storeUrl: 'https://kvstore.test', username: 'alice' }
const bob = { storeUrl: 'https://kvstore.test', username: 'bob' }

test('owner is stored on create and returned by list', async () => {
    const { store } = setup()
    await store.save({ id: 'p', content: 'x', contentType: 'text/plain', editorType: 'texteditor', owner: alice })
    assert.deepEqual((await store.list())[0].owner, alice)
})

test('an owner is never replaced by a later save', async () => {
    const { store, records } = setup()
    await store.save({ id: 'p', content: 'x', owner: alice })
    await store.save({ id: 'p', content: 'y', owner: bob })
    assert.deepEqual(records.get('p').owner, alice)
})

test('an ownerless page is claimed by the next save, and stays ownerless without one', async () => {
    const { store, records } = setup()
    await store.save({ id: 'p', content: 'x' })
    assert.equal(records.get('p').owner, null)
    assert.equal((await store.list())[0].owner, null)
    await store.save({ id: 'p', content: 'y' })
    assert.equal(records.get('p').owner, null)
    await store.save({ id: 'p', content: 'z', owner: bob })
    assert.deepEqual(records.get('p').owner, bob)
})
