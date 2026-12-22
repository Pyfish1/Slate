import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { STATUS_CODES } from 'node:http'

process.env.DB_PATH = ':memory:'
const { app } = await import('../src/app.js')

let server 
before(() => new Promise((resolve) => { server = app.listen(0, resolve)}))
after(() => server.close())

async function api(method, path, body) {
    const response = await fetch(`http://localhost:${server.address().port}${path}`, {
        method,
        headers: body === undefined ? {} : {'Content-Type': 'application/json'},
        body: typeof body === 'string' ? body : JSON.stringify(body),
    })  
    const text = await response.text()
    return { status: response.status, headers: response.headers, body: text ? JSON.parse(text) : null}
}

test('GET /api/notes | Lists all notes', async() => {
    const res = await api('GET', '/api/notes')
    
    assert.equal(res.status, 200)
    assert.ok(Array.isArray(res.body.notes))
    // Because response is wrapped | notes : [{...}]
})

test('POST /api/notes | Creates a note', async() => {
    const res = await api('POST', '/api/notes',
        {title: 'Groceries', content: 'milk'}
    )

    assert.equal(res.status, 201)
    assert.equal(res.body.title, 'Groceries')
    assert.equal(res.headers.get('location'), `/api/notes/${res.body.id}`)
})

test('GET /api/notes/:id | Fetch created note by ID', async() => {
    // Arrange
    const row = {title : 'Find me', content: 'hello'}
    const created = await api('POST', '/api/notes', row)

    // Act
    const location = created.headers.get('location')
    const fetched = await api('GET', location)

    // Assert
    assert.equal(fetched.status, 200)
    assert.equal(fetched.body.id, created.body.id)
    assert.equal(fetched.body.title, row.title)
})

test('GET /api/notes/:id | Fetch non-existent note', async() => {
    const res = await api('GET', '/api/notes/9999')

    assert.equal(res.status, 404)
    assert.equal(res.body.title, STATUS_CODES[404])
})

test('POST /api/notes | Blank title', async() => {
    const row = {title: "   "}
    const res = await api('POST', '/api/notes', row)

    assert.equal(res.status, 400)
    assert.equal(res.body.detail, "Title cannot be blank")
})

test('POST /api/notes | Title exceeds maximum length', async() => {
    const row = {title: "a".repeat(121)}
    const res = await api('POST', '/api/notes', row)

    assert.equal(res.status, 400)
    assert.equal(res.body.detail, "Title must be at most 120 characters")
})

test('POST /api/notes | Accepts a title of exactly 120 characters', async() => {
    const title = 'a'.repeat(120)
    const res = await api('POST', '/api/notes', { title })

    assert.equal(res.status, 201)
    assert.equal(res.body.title, title)
})

test('POST /api/notes | Missing content defaults to an empty string', async() => {
    const res = await api('POST', '/api/notes', { title: 'No content' })

    assert.equal(res.status, 201)
    assert.equal(res.body.content, '')
})

test('POST /api/notes | Saves the language', async() => {
    const res = await api('POST', '/api/notes', { title: 'Two Sum', language: 'javascript' })

    assert.equal(res.status, 201)
    assert.equal(res.body.language, 'javascript')
})

test('POST /api/notes | Missing language defaults to plaintext', async() => {
    const res = await api('POST', '/api/notes', { title: 'No language' })

    assert.equal(res.status, 201)
    assert.equal(res.body.language, 'plaintext')
})

test('POST /api/notes | Rejects an unknown language', async() => {
    const res = await api('POST', '/api/notes', { title: 'Fruit', language: 'banana' })

    assert.equal(res.status, 400)
    assert.match(res.body.detail, /Language must be one of/)
})

test('PUT /api/notes/:id | Updates the fields but keeps createdAt', async() => {
    const created = await api('POST', '/api/notes', { title: 'Before', content: 'old' })

    const res = await api('PUT', `/api/notes/${created.body.id}`, { title: 'After', content: 'new', language: 'python' })

    assert.equal(res.status, 200)
    assert.equal(res.body.title, 'After')
    assert.equal(res.body.content, 'new')
    assert.equal(res.body.language, 'python')
    assert.equal(res.body.createdAt, created.body.createdAt)
})

test('PUT /api/notes/:id | Update non-existent note', async() => {
    const res = await api('PUT', '/api/notes/9999', { title: 'Nobody home' })

    assert.equal(res.status, 404)
})

test('DELETE /api/notes/:id | Deletes the note', async() => {
    const created = await api('POST', '/api/notes', { title: 'Delete me' })

    const res = await api('DELETE', `/api/notes/${created.body.id}`)
    const fetched = await api('GET', `/api/notes/${created.body.id}`)

    assert.equal(res.status, 204)
    assert.equal(res.body, null)
    assert.equal(fetched.status, 404)
})

test('DELETE /api/notes/:id | Delete non-existent note', async() => {
    const res = await api('DELETE', '/api/notes/9999')

    assert.equal(res.status, 404)
})

test('GET /api/unknown | Unknown route returns a JSON 404', async() => {
    const res = await api('GET', '/api/unknown')

    assert.equal(res.status, 404)
    assert.match(res.body.detail, /\/api\/unknown/)
})

test('POST /api/notes | Broken JSON returns a JSON 400', async() => {
    const res = await api('POST', '/api/notes', '{"title":')

    assert.equal(res.status, 400)
    assert.equal(res.body.detail, 'Request body is not valid JSON')
})



