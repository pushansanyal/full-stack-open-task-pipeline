const test = require('node:test')
const assert = require('node:assert/strict')
const { createServer } = require('./server')

test('health and task lifecycle', async t => {
  const server = createServer()
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => new Promise(resolve => server.close(resolve)))
  const base = `http://127.0.0.1:${server.address().port}`
  assert.deepEqual(await (await fetch(`${base}/health`)).json(), { status: 'ok' })
  const created = await fetch(`${base}/tasks`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Review pipeline' })
  })
  assert.equal(created.status, 201)
  assert.deepEqual(await created.json(), { id: 1, title: 'Review pipeline', done: false })
  const toggled = await fetch(`${base}/tasks/1/toggle`, { method: 'POST' })
  assert.equal((await toggled.json()).done, true)
  assert.equal((await (await fetch(`${base}/tasks`)).json()).length, 1)
})

test('rejects invalid task input', async t => {
  const server = createServer()
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => new Promise(resolve => server.close(resolve)))
  const response = await fetch(`http://127.0.0.1:${server.address().port}/tasks`, {
    method: 'POST', body: '{'
  })
  assert.equal(response.status, 400)
  const missing = await fetch(`http://127.0.0.1:${server.address().port}/tasks/999/toggle`, { method: 'POST' })
  assert.equal(missing.status, 404)
})
