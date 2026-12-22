import express from 'express'
import { db } from './db.js'
import { sendProblem } from './problem.js'
import { notesRouter } from './routes/notes.js'
import path from 'node:path'

export const app = express()
app.use(express.json())

app.get('/api/health', (req, res) => {
    const { count } = db.prepare('SELECT COUNT(*) AS count FROM notes').get()
    res.json({
        ok : true,
        notes : count
    })
})

app.use('/api/notes', notesRouter)

// Catch-all
app.use('/api', (req, res) => {
    return sendProblem(res, 404, `No route for ${req.method} ${req.originalUrl}`)
})

const clientDist = path.join(import.meta.dirname, '..', '..', 'client', 'dist')
app.use(express.static(clientDist))

// Non-default error handling
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return sendProblem(res, 400, `Request body is not valid JSON`)
    } else {
        console.error(err)
        return sendProblem(res, 500, "Something went wrong on the server")
    }
})



