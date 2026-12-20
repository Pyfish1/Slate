import express from 'express'
import { db } from './db.js'

const port = process.env.PORT ?? 3000

const app = express()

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

// Placeholder colon
app.get('/api/notes/:id', (req, res) => {
    const id = req.params.id
    const row = db.prepare('SELECT * FROM notes WHERE id = ?').get(id)
    if (!row) { // catch undefined
        return res.status(404).json({
            "status": 404, 
            "title": "Not Found", 
            "detail": `Note ${id} was not found`
        })
    } 

    // Singular notes are returned bare
    res.json(toNote(row))
})

app.listen(port, () => {
    console.log(`Server started at http://localhost:${port}`)
})

