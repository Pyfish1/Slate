import express from 'express'
import { db } from './db.js'
import { STATUS_CODES } from 'node:http'

const port = process.env.PORT ?? 3000
const MAX_TITLE_LENGTH = 120
const MAX_CONTENT_LENGTH = 20000

const app = express()
app.use(express.json())

function sendProblem(res, status, detail) {
    return res.status(status).json({
        status: status,
        title: STATUS_CODES[status],
        detail: detail
    })
}

app.get('/api/health', (req, res) => {
    const { count } = db.prepare('SELECT COUNT(*) AS count FROM notes').get()
    res.json({
        ok : true,
        notes : count
    })
})

function toNote(row) {
    return {
        id: row.id,
        title: row.title,
        content: row.content,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        language: row.language
    }
}

app.get('/api/notes', (req, res) => {
    const rows = db.prepare('SELECT * FROM notes ORDER BY updated_at DESC, id DESC').all()
    // REMEMBER : response is wrapped not bare
    res.json({
        notes : rows.map(toNote)
    })
})

app.get('/api/notes/:id', (req, res) => {
    const id = req.params.id
    const row = db.prepare('SELECT * FROM notes WHERE id = ?').get(id)
    if (!row) { // catch undefined
        return sendProblem(res, 404, `Note ${id} was not found`)
    } 

    // Singular notes are returned bare
    res.json(toNote(row))
})

// Checks a note sent by a client. Returns { error } if something is wrong,
// otherwise the cleaned values { title, content }.
function validateNote(body) {
    const { title, content = '' } = body ?? {} // content is optional: missing means ''

    // Title: must be text, not blank, at most MAX_TITLE_LENGTH characters
    if (typeof title !== 'string') return { error: 'Title is required and must be text' }
    const trimmedTitle = title.trim()
    if (trimmedTitle === '') return { error: 'Title cannot be blank' }
    if (trimmedTitle.length > MAX_TITLE_LENGTH) return { error: `Title must be at most ${MAX_TITLE_LENGTH} characters` }

    // Content: must be text (may be empty), at most MAX_CONTENT_LENGTH characters
    if (typeof content !== 'string') return { error: 'Content must be text' }
    if (content.length > MAX_CONTENT_LENGTH) return { error: `Content must be at most ${MAX_CONTENT_LENGTH} characters` }

    return { title: trimmedTitle, content }
}

app.post('/api/notes', (req, res) => {
    const result = validateNote(req.body)
    if (result.error) {
        return sendProblem(res, 400, result.error)
    }
    const { title, content } = result 
    
    const now = new Date().toISOString()
    const row = db.prepare('INSERT INTO notes (title, content, created_at, updated_at) VALUES (?, ?, ?, ?) RETURNING *')
                .get(title, content, now, now)
    return res.status(201).location(`/api/notes/${row.id}`).json(toNote(row))
})

app.put('/api/notes/:id', (req, res) => {
    const id = req.params.id 
    const result = validateNote(req.body) 
    if (result.error) {
        return sendProblem(res, 400, result.error)
    }
    const { title, content } = result
    
    const now = new Date().toISOString()
    const row = db.prepare('UPDATE notes SET title = ?, content = ?, updated_at = ? WHERE id = ? RETURNING *')
                .get(title, content, now, id)
    
    if (!row) {
        return sendProblem(res, 404, `Note ${id} was not found`)
    } 

    return res.status(200).json(toNote(row))
})

app.delete('/api/notes/:id', (req, res) => {
    const id = req.params.id 
    const { changes } = db.prepare('DELETE FROM notes WHERE id = ?').run(id)
    if (changes === 1) {
        return res.sendStatus(204)
    } else {
        return sendProblem(res, 404, `Note ${id} was not found`)
    }
})

// Catch-all
app.use('/api', (req, res) => {
    return sendProblem(res, 404, `No route for ${req.method} ${req.originalUrl}`)
})

// Non-default error handling
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return sendProblem(res, 400, `Request body is not valid JSON`)
    } else {
        console.error(err)
        return sendProblem(res, 500, "Something went wrong on the server")
    }
})

app.listen(port, () => {
    console.log(`Server started at http://localhost:${port}`)
})

