/*
 * Copyright 2025 Adam Bishop Comer
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import fs from 'node:fs'
import Database from 'better-sqlite3'

const databasePath = process.env.DATABASE_PATH
if (!databasePath) {
  throw new Error('DATABASE_PATH must be set to the SQLite database file path.')
}

declare global {
  var sqliteDB: Database.Database | undefined
}

// Vite's dev server re-evaluates this module after server-side edits, so reuse the open
// handle instead of leaking a new connection on every reload.
export const db = (globalThis.sqliteDB ??= new Database(databasePath))

export const initDB = () => {
  const initDBData = fs.readFileSync('./repo/db.sql', 'utf8')

  db.exec(initDBData)
}
