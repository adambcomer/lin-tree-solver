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

import {
  Accordion,
  Button,
  Chip,
  CloseButton,
  FieldError,
  Input,
  Label,
  TextField
} from '@heroui/react'
import { getColor } from './colors'
import {
  parseRuleTags,
  tagToString,
  Ruleset,
  RulesetActions,
  RulesetActionTypes
} from './useWorkspace'
import { Dispatch, ReactNode, useState } from 'react'

const AddIcon = () => (
  <svg xmlns='http://www.w3.org/2000/svg' height='18px' viewBox='0 -960 960 960' width='18px'>
    <path d='M444-444H276q-15.3 0-25.65-10.29Q240-464.58 240-479.79t10.35-25.71Q260.7-516 276-516h168v-168q0-15.3 10.29-25.65Q464.58-720 479.79-720t25.71 10.35Q516-699.3 516-684v168h168q15.3 0 25.65 10.29Q720-495.42 720-480.21t-10.35 25.71Q699.3-444 684-444H516v168q0 15.3-10.29 25.65Q495.42-240 480.21-240t-25.71-10.35Q444-260.7 444-276v-168Z' />
  </svg>
)

interface ChipCloseButtonProps {
  label: string
  onPress: () => void
}

const ChipCloseButton = ({ label, onPress }: ChipCloseButtonProps) => (
  <CloseButton
    aria-label={`Delete ${label}`}
    onPress={onPress}
    className='size-5 p-0 bg-transparent text-current opacity-70 hover:bg-black/10 hover:opacity-100 [&_svg]:size-3.5 [&_svg]:m-0'
  />
)

interface PosRulesetEditorProps {
  ruleset: Ruleset
  updateRuleset: Dispatch<RulesetActions>
}

const PosRulesetEditor = ({ ruleset, updateRuleset }: PosRulesetEditorProps) => {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  return (
    <>
      {ruleset.pos.size === 0 && (
        <p className='text-sm text-muted mb-4'>
          Start by defining your parts of speech (e.g., N for noun, V for verb, Det for determiner).
          These will be used to annotate your sentence.
        </p>
      )}
      <div className='flex flex-wrap gap-2 mb-4'>
        {[...ruleset.pos].map((p, i) => (
          <Chip
            key={p}
            size='lg'
            className='text-white font-mono'
            style={{ backgroundColor: getColor(i) }}
          >
            {p}
            <ChipCloseButton
              label={p}
              onPress={() => updateRuleset({ type: RulesetActionTypes.DeletePOS, pos: p })}
            />
          </Chip>
        ))}
        <Button
          variant='tertiary'
          className='cursor-pointer rounded-full h-[28px] font-mono'
          size='sm'
          onPress={() => setEditing(true)}
          isDisabled={editing}
        >
          <AddIcon />
          New POS
        </Button>
      </div>

      {editing && (
        <div className='flex flex-row gap-4 mb-4'>
          <TextField
            className='flex-grow'
            value={value}
            onChange={(text) => {
              setValue(text)
              setError('')
            }}
            isInvalid={!!error}
          >
            <Label>New POS</Label>
            <Input />
            <FieldError>{error}</FieldError>
          </TextField>
          <Button
            onPress={() => {
              if (ruleset.pos.has(value)) {
                setError('POS already exists. Enter a new POS.')
                return
              }

              updateRuleset({ type: RulesetActionTypes.AddPOS, pos: value })
              setValue('')
              setEditing(false)
            }}
            isDisabled={!value}
            variant='primary'
            className='mt-6'
          >
            Add POS
          </Button>
        </div>
      )}
    </>
  )
}

interface RootRulesetEditorProps {
  ruleset: Ruleset

  updateRuleset: Dispatch<RulesetActions>
}

const RootRulesetEditor = ({ ruleset, updateRuleset }: RootRulesetEditorProps) => {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  return (
    <>
      {ruleset.roots.size === 0 && (
        <p className='text-sm text-muted mb-4'>
          Root tags determine which rules can serve as the top-level node in your syntax tree.
          Typically this is &quot;S&quot; for sentence, but you can also use NP, VP, etc. for
          phrase-level analyses.
        </p>
      )}
      <div className='flex mb-4 overflow-scroll'>
        {[...ruleset.roots].map((r) => (
          <Chip key={r} size='lg' className='mr-2 font-mono'>
            {r}
            <ChipCloseButton
              label={r}
              onPress={() => updateRuleset({ type: RulesetActionTypes.DeleteRoot, root: r })}
            />
          </Chip>
        ))}
        <Button
          variant='tertiary'
          className='cursor-pointer rounded-full h-[28px] font-mono'
          size='sm'
          onPress={() => setEditing(true)}
          isDisabled={editing}
        >
          <AddIcon />
          New Root
        </Button>
      </div>

      {editing && (
        <div className='flex flex-row gap-4 mb-4'>
          <TextField
            className='flex-grow'
            value={value}
            onChange={(text) => {
              setValue(text)
              setError('')
            }}
            isInvalid={!!error}
          >
            <Label>New Root</Label>
            <Input />
            <FieldError>{error}</FieldError>
          </TextField>
          <Button
            onPress={() => {
              if (ruleset.roots.has(value)) {
                setError('Root already exists. Enter a new Root.')
                return
              } else if (ruleset.rules.every((r) => value !== r.name)) {
                // TODO: Check if POS works here
                setError('Root must reference an existing Rule. Enter a new Root')
                return
              }

              updateRuleset({ type: RulesetActionTypes.AddRoot, root: value })
              setValue('')
              setEditing(false)
            }}
            isDisabled={!value}
            variant='primary'
            className='mt-6'
          >
            Add Root
          </Button>
        </div>
      )}
    </>
  )
}

interface RuleRulesetEditorProps {
  ruleset: Ruleset

  updateRuleset: Dispatch<RulesetActions>
}

const RuleRulesetEditor = ({ ruleset, updateRuleset }: RuleRulesetEditorProps) => {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState({ text: '', error: '' })
  const [value, setValue] = useState({ text: '', error: '' })

  const colorMap = new Map([...ruleset.pos].map((p, i) => [p, getColor(i)]))

  return (
    <div className='overflow-x-scroll'>
      {ruleset.rules.length === 0 && (
        <div className='text-sm text-muted mb-4'>
          <p className='mb-2'>
            Define your phrase structure rules using EBNF-like syntax. For example:
          </p>
          <code className='block bg-surface-secondary p-3 rounded-xl font-mono text-xs'>
            S → NP VP
            <br />
            NP → (Det) N
            <br />
            VP → V (NP)
          </code>
          <p className='mt-2 text-xs'>
            Use <code className='bg-surface-secondary px-1 rounded'>{'{ }'}</code> for alternatives,{' '}
            <code className='bg-surface-secondary px-1 rounded'>( )</code> for optional, and{' '}
            <code className='bg-surface-secondary px-1 rounded'>(+)</code> for repeating elements.
          </p>
        </div>
      )}
      {ruleset.rules.map((rule, i) => (
        <div key={i} className='mb-4 flex items-center'>
          <Chip size='lg' className='mr-2 font-mono'>
            {rule.name}
            <ChipCloseButton
              label={rule.name}
              onPress={() => updateRuleset({ type: RulesetActionTypes.DeleteRule, index: i })}
            />
          </Chip>
          <div className='!text-lg mr-2'>
            <svg
              xmlns='http://www.w3.org/2000/svg'
              height='20px'
              viewBox='0 -960 960 960'
              width='20px'
            >
              <path d='M726-444H132q-15.3 0-25.65-10.29Q96-464.58 96-479.79t10.35-25.71Q116.7-516 132-516h594L573.8-668.26Q563-679 563-693.5q0-14.5 11-25.5t25.5-11q14.5 0 25.5 11l214 214q5 5.4 7.5 11.7 2.5 6.3 2.5 13.5t-2.5 13.5Q844-460 839-455L625-241q-11 11-25 10.5t-25-11.02q-11-11.48-11-26.15 0-14.66 11-25.33l151-151Z' />
            </svg>
          </div>
          {rule.tags.map((tag, i) => (
            <Chip
              key={i}
              size='lg'
              className='mr-2 font-mono'
              style={
                tag.values.length && ruleset.pos.has(tag.values[0])
                  ? {
                      backgroundColor: colorMap.get(tag.values[0]),
                      color: '#fff'
                    }
                  : {}
              }
            >
              {tagToString(tag).length ? ` ${tagToString(tag)} ` : tagToString(tag)}
            </Chip>
          ))}
        </div>
      ))}
      <Button
        variant='tertiary'
        className='cursor-pointer rounded-full h-[28px] font-mono mb-4'
        size='sm'
        onPress={() => setEditing(true)}
        isDisabled={editing}
      >
        <AddIcon />
        New Rule
      </Button>

      {editing && (
        <div className='flex flex-row gap-4 mb-4'>
          <TextField
            className='flex-grow'
            value={name.text}
            onChange={(text) => setName({ text: text, error: '' })}
            isInvalid={!!name.error}
          >
            <Label>New Rule Name</Label>
            <Input />
            <FieldError>{name.error}</FieldError>
          </TextField>
          <TextField
            className='flex-grow'
            value={value.text}
            onChange={(text) => setValue({ text: text, error: '' })}
            isInvalid={!!value.error}
          >
            <Label>New Rule</Label>
            <Input />
            <FieldError>{value.error}</FieldError>
          </TextField>
          <Button
            onPress={() => {
              if (ruleset.pos.has(name.text)) {
                setName({
                  ...name,
                  error: 'Rule Name must not be a POS. Enter a new Rule Name'
                })
                return
              }

              const tags = parseRuleTags(value.text)
              if (
                !tags.every((t) =>
                  t.values.every(
                    (v) => ruleset.pos.has(v) || ruleset.rules.findIndex((r) => r.name === v) !== -1
                  )
                )
              ) {
                setValue({
                  ...value,
                  error:
                    'Rule is invalid because it references an non-existent tag. Enter a new Rule'
                })
                return
              }
              updateRuleset({
                type: RulesetActionTypes.AddRule,
                name: name.text,
                rule: value.text
              })
              setName({ text: '', error: '' })
              setValue({ text: '', error: '' })
              setEditing(false)
            }}
            isDisabled={!name.text || !value.text}
            variant='primary'
            className='mt-6'
          >
            Add Rule
          </Button>
        </div>
      )}
    </div>
  )
}

interface RulesetEditorProps {
  ruleset: Ruleset
  updateRuleset: Dispatch<RulesetActions>
}

interface RulesetSectionProps {
  title: string
  subtitle: string
  children: ReactNode
}

const RulesetSection = ({ title, subtitle, children }: RulesetSectionProps) => (
  <Accordion.Item id={title}>
    <Accordion.Heading>
      <Accordion.Trigger>
        <div className='flex flex-col items-start text-left'>
          <span className='text-lg'>{title}</span>
          <span className='text-sm font-normal text-muted'>{subtitle}</span>
        </div>
        <Accordion.Indicator />
      </Accordion.Trigger>
    </Accordion.Heading>
    <Accordion.Panel>
      <Accordion.Body>{children}</Accordion.Body>
    </Accordion.Panel>
  </Accordion.Item>
)

export const RulesetEditor = ({ ruleset, updateRuleset }: RulesetEditorProps) => {
  return (
    <Accordion variant='surface' allowsMultipleExpanded>
      <RulesetSection
        title='Parts of Speech'
        subtitle='Define the grammatical categories used in your analysis (e.g., N, V, Det)'
      >
        <PosRulesetEditor ruleset={ruleset} updateRuleset={updateRuleset} />
      </RulesetSection>

      <RulesetSection
        title='Root Tags'
        subtitle='Specify which rules can serve as the starting point for your trees'
      >
        <RootRulesetEditor ruleset={ruleset} updateRuleset={updateRuleset} />
      </RulesetSection>

      <RulesetSection
        title='Syntax Rules'
        subtitle='Create phrase structure rules that define how constituents combine'
      >
        <RuleRulesetEditor ruleset={ruleset} updateRuleset={updateRuleset} />
      </RulesetSection>
    </Accordion>
  )
}
