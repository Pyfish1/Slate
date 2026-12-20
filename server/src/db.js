import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const dbPath = process.env.DB_PATH ?? path.join(import.meta.dirname, '..', 'slate.db')
export const db = new DatabaseSync(dbPath)

const migrations = [
    `CREATE TABLE notes (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
    )`,

    `ALTER TABLE notes ADD COLUMN language TEXT NOT NULL DEFAULT 'plaintext'`
]

const { user_version } = db.prepare('PRAGMA user_version').get()
for (let i = user_version; i < migrations.length; i++) {
    db.exec('BEGIN')
    try {
        db.exec(migrations[i])
        db.exec(`PRAGMA user_version = ${i + 1}`)
        db.exec('COMMIT')
    } catch (err) {
        db.exec('ROLLBACK')
        throw err 
    }
    console.log(`Applied migration ${i + 1}`)
}


