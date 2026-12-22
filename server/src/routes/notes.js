import express from 'express'
import { db } from '../db.js'
import { sendProblem } from '../problem.js'
export const notesRouter = express.Router()

const MAX_TITLE_LENGTH = 120
const MAX_CONTENT_LENGTH = 20000
const LANGUAGES = ['plaintext', 'javascript', 'python']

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

notesRouter.get('/', (req, res) => {
    const rows = db.prepare('SELECT * FROM notes ORDER BY updated_at DESC, id DESC').all()
    // REMEMBER : response is wrapped not bare
    res.json({
        notes : rows.map(toNote)
    })
})

notesRouter.get('/:id', (req, res) => {
    const id = req.params.id
    const row = db.prepare('SELECT * FROM notes WHERE id = ?').get(id)
    if (!row) { // catch undefined
        return sendProblem(res, 404, `Note ${id} was not found`)
    } 

    // Singular notes are returned bare
    res.json(toNote(row))
})

function validateNote(body) {
    const { title, content = '', language = 'plaintext' } = body ?? {} // content is optional: missing means ''

    // Title: must be text, not blank, at most MAX_TITLE_LENGTH characters
    if (typeof title !== 'string') return { error: 'Title is required and must be text' }
    const trimmedTitle = title.trim()
    if (trimmedTitle === '') return { error: 'Title cannot be blank' }
    if (trimmedTitle.length > MAX_TITLE_LENGTH) return { error: `Title must be at most ${MAX_TITLE_LENGTH} characters` }

    // Content: must be text (may be empty), at most MAX_CONTENT_LENGTH characters
    if (typeof content !== 'string') return { error: 'Content must be text' }
    if (content.length > MAX_CONTENT_LENGTH) return { error: `Content must be at most ${MAX_CONTENT_LENGTH} characters` }

    if (!LANGUAGES.includes(language)) return {error: `Language must be one of ${LANGUAGES.join(', ')}`}

    return { title: trimmedTitle, content, language }
}

notesRouter.post('/', (req, res) => {
    const result = validateNote(req.body)
    if (result.error) {
        return sendProblem(res, 400, result.error)
    }
    const { title, content, language } = result 
    
    const now = new Date().toISOString()
    const row = db.prepare('INSERT INTO notes (title, content, language, created_at, updated_at) VALUES (?, ?, ?, ?, ?) RETURNING *')
                .get(title, content, language, now, now)
    return res.status(201).location(`${req.baseUrl}/${row.id}`).json(toNote(row))
})

notesRouter.put('/:id', (req, res) => {
    const id = req.params.id 
    const result = validateNote(req.body) 
    if (result.error) {
        return sendProblem(res, 400, result.error)
    }
    const { title, content, language } = result
    
    const now = new Date().toISOString()
    const row = db.prepare('UPDATE notes SET title = ?, content = ?, language = ?, updated_at = ? WHERE id = ? RETURNING *')
                .get(title, content, language, now, id)
    
    if (!row) {
        return sendProblem(res, 404, `Note ${id} was not found`)
    } 

    return res.status(200).json(toNote(row))
})

notesRouter.delete('/:id', (req, res) => {
    const id = req.params.id 
    const { changes } = db.prepare('DELETE FROM notes WHERE id = ?').run(id)
    if (changes === 1) {
        return res.sendStatus(204)
    } else {
        return sendProblem(res, 404, `Note ${id} was not found`)
    }
})
