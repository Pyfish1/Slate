import express from 'express'

const port = process.env.PORT ?? 3000

const app = express()

app.get('/api/health', (req, res) => {
    res.json({ok : true})
})

app.listen(port, () => {
    console.log(`Server started at http://localhost:${port}`)
})