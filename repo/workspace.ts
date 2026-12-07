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

import { Database } from 'better-sqlite3'
import { Sentence, RuleSet } from './proto/bundle.js'
import { DP_HYPOTHESIS_SENTENCE, DEFAULT_SENTENCE } from './data/sentence.js'
import { DEFAULT_RULESET, DP_HYPOTHESIS_RULESET, XBAR_RULESET } from './data/ruleset.js'
import { RuleSetType } from './ruleset-type.js'

export { RuleSetType, isRuleSetType } from './ruleset-type.js'
export { Sentence, RuleSet } from './proto/bundle.js'

export const isSentence = (value: unknown): value is Sentence => !!value && !Sentence.verify(value)

export const isRuleSet = (value: unknown): value is RuleSet => !!value && !RuleSet.verify(value)

interface WorkspaceRow {
  id: string
  ruleset: Buffer
  sentence: Buffer
  created_at: string
  updated_at: string
}

const PRESETS: Record<
  RuleSetType,
  { sentence: Sentence.$Properties; ruleset: RuleSet.$Properties }
> = {
  [RuleSetType.Basic]: { sentence: DEFAULT_SENTENCE, ruleset: DEFAULT_RULESET },
  [RuleSetType.XBar]: { sentence: DEFAULT_SENTENCE, ruleset: XBAR_RULESET },
  [RuleSetType.DPHypothesis]: { sentence: DP_HYPOTHESIS_SENTENCE, ruleset: DP_HYPOTHESIS_RULESET }
}

export const createWorkspace = (db: Database, id: string, type: RuleSetType) => {
  const timestamp = new Date().toISOString()
  const preset = PRESETS[type]

  db.prepare(
    'INSERT INTO workspaces (id, sentence, ruleset, created_at, updated_at) VALUES (?, ?, ?, ?, ?);'
  ).run(
    id,
    Sentence.encode(preset.sentence).finish(),
    RuleSet.encode(preset.ruleset).finish(),
    timestamp,
    timestamp
  )
}

export const getWorkspace = (db: Database, id: string) => {
  const row = db
    .prepare<string, WorkspaceRow>(
      'SELECT id, sentence, ruleset, created_at, updated_at FROM workspaces WHERE id = ?;'
    )
    .get(id)
  if (!row) {
    return undefined
  }

  return {
    id: row.id,
    ruleset: RuleSet.decode(row.ruleset),
    sentence: Sentence.decode(row.sentence),
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at)
  }
}

export const updateWorkspace = (db: Database, id: string, ruleset: RuleSet, sentence: Sentence) => {
  db.prepare('UPDATE workspaces SET sentence = ?, ruleset = ?, updated_at = ? WHERE id = ?;').run(
    Sentence.encode(sentence).finish(),
    RuleSet.encode(ruleset).finish(),
    new Date().toISOString(),
    id
  )
}
