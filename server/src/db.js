import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const dbPath = process.env.DB_PATH ?? path.join(import.meta.dirname, '..', 'slate.db')
export const db = new DatabaseSync(dbPath)

db.exec(`CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
    )`)