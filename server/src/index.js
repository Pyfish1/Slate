import express from 'express'
import { db } from './db.js'

const port = process.env.PORT ?? 3000

const app = express()

app.get('/api/health', (req, res) => {
    const { count } = db.prepare('SELECT COUNT(*) AS count FROM notes').get()
    res.json({
        "ok" : true,
        "notes" : count
    })
})

app.listen(port, () => {
    console.log(`Server started at http://localhost:${port}`)
})