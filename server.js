const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')

function createServer() {
  const tasks = []
  let nextId = 1
  const page = fs.readFileSync(path.join(__dirname, 'index.html'))
  return http.createServer(async (req, res) => {
    const send = (status, body) => {
      res.writeHead(status, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(body))
    }
    const url = new URL(req.url, 'http://localhost')
    if (req.method === 'GET' && url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      return res.end(page)
    }
    if (req.method === 'GET' && url.pathname === '/health') return send(200, { status: 'ok' })
    if (req.method === 'GET' && url.pathname === '/tasks') return send(200, tasks)
    if (req.method === 'POST' && url.pathname === '/tasks') {
      let body = ''
      for await (const chunk of req) {
        body += chunk
        if (body.length > 4096) return send(413, { error: 'Request too large' })
      }
      let input
      try { input = JSON.parse(body) } catch { return send(400, { error: 'Invalid JSON' }) }
      if (typeof input?.title !== 'string' || !input.title.trim() || input.title.length > 200) {
        return send(400, { error: 'A title of at most 200 characters is required' })
      }
      const task = { id: nextId++, title: input.title.trim(), done: false }
      tasks.push(task)
      return send(201, task)
    }
    const match = url.pathname.match(/^\/tasks\/(\d+)\/toggle$/)
    if (req.method === 'POST' && match) {
      const task = tasks.find(item => item.id === Number(match[1]))
      if (!task) return send(404, { error: 'Task not found' })
      task.done = !task.done
      return send(200, task)
    }
    return send(404, { error: 'Not found' })
  })
}

if (require.main === module) {
  const port = process.env.PORT || 3000
  createServer().listen(port, () => console.log(`Task API listening on ${port}`))
}

module.exports = { createServer }
