/*
 * Copyright 2025 Adam Comer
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

import { cn, Description, Input, Label, TextField } from '@heroui/react'
import { Ruleset, Sentence, SentenceActions, SentenceActionTypes } from './useWorkspace'
import { getColor } from './colors'
import { Dispatch, useState } from 'react'

interface SentenceEditorProps {
  sentence: Sentence
  ruleset: Ruleset
  updateSentence: Dispatch<SentenceActions>
}

export const SentenceEditor = ({ sentence, ruleset, updateSentence }: SentenceEditorProps) => {
  const [sentenceText, setSentenceText] = useState(sentence.words.map((s) => s.text).join(' '))

  return (
    <div>
      <TextField
        fullWidth
        value={sentenceText}
        onChange={(text) => {
          setSentenceText(text)
          updateSentence({
            type: SentenceActionTypes.UpdateSentenceText,
            text
          })
        }}
      >
        <Label>Sentence</Label>
        <Input placeholder='Enter your sentence here...' />
        <Description>Type a sentence. Each word will appear below for annotation.</Description>
      </TextField>

      {sentence.words.length > 0 && (
        <p className='text-sm text-muted mt-6 mb-2'>
          Click on the parts of speech tags below to annotate each word. You can select multiple
          tags if a word could have different grammatical functions.
        </p>
      )}

      <div className='grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mt-4'>
        {sentence.words.map((w, wordIndex) => (
          <div key={wordIndex} className='border-2 border-border rounded-xl p-4'>
            <div className='text-center font-bold'>{w.text}</div>
            <div className='grid grid-cols-2 gap-2 mt-4'>
              {[...ruleset.pos].map((p, i) => (
                <div
                  key={p}
                  style={w.pos.has(p) ? { backgroundColor: getColor(i), color: '#fff' } : {}}
                  onClick={() =>
                    w.pos.has(p)
                      ? updateSentence({
                          type: SentenceActionTypes.DeleteWordPOS,
                          index: wordIndex,
                          pos: p
                        })
                      : updateSentence({
                          type: SentenceActionTypes.AddWordPOS,
                          index: wordIndex,
                          pos: p
                        })
                  }
                  className={cn(
                    'py-2 text-center font-mono cursor-pointer rounded-lg border-2 border-border',
                    {
                      [`bg-${getColor(i)} text-white border-transparent`]: w.pos.has(p)
                    }
                  )}
                >
                  {p}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
