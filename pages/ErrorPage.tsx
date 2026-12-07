/*
 * Copyright 2026 Adam Comer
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

import { Link } from 'react-router'
import { Button } from '@heroui/button'
import { Card, CardBody } from '@heroui/card'
import { Chip } from '@heroui/chip'

import { colors } from './builder/colors'

const nodes = {
  S: { x: 180, y: 24 },
  NP: { x: 80, y: 104 },
  VP: { x: 280, y: 104 },
  N: { x: 80, y: 184 },
  Neg: { x: 220, y: 184 },
  V: { x: 340, y: 184 }
}

type NodeLabel = keyof typeof nodes

const branches: NodeLabel[] = ['S', 'NP', 'VP']

const leaves: { label: NodeLabel; word: string; color: string }[] = [
  { label: 'N', word: 'page', color: colors[0] },
  { label: 'Neg', word: 'not', color: colors[4] },
  { label: 'V', word: 'found', color: colors[8] }
]

const edges: [NodeLabel, NodeLabel][] = [
  ['S', 'NP'],
  ['S', 'VP'],
  ['NP', 'N'],
  ['VP', 'Neg'],
  ['VP', 'V']
]

const NotFoundTree = () => (
  <svg
    viewBox='0 0 380 244'
    role='img'
    aria-label='Syntax tree for the sentence "page not found"'
    className='w-full h-auto font-mono'
  >
    {edges.map(([from, to]) => (
      <line
        key={`${from}-${to}`}
        x1={nodes[from].x}
        y1={nodes[from].y + 14}
        x2={nodes[to].x}
        y2={nodes[to].y - 14}
        className='stroke-default-400'
        strokeWidth={2}
        strokeLinecap='round'
      />
    ))}
    {branches.map((label) => (
      <text
        key={label}
        x={nodes[label].x}
        y={nodes[label].y}
        textAnchor='middle'
        dominantBaseline='middle'
        fontSize={20}
        className='fill-foreground'
      >
        {label}
      </text>
    ))}
    {leaves.map(({ label, word, color }) => (
      <g key={label}>
        <text
          x={nodes[label].x}
          y={nodes[label].y}
          textAnchor='middle'
          dominantBaseline='middle'
          fontSize={20}
          className='fill-foreground'
        >
          {label}
        </text>
        <rect
          x={nodes[label].x - 22}
          y={nodes[label].y + 14}
          width={44}
          height={6}
          rx={3}
          fill={color}
        />
        <text
          x={nodes[label].x}
          y={nodes[label].y + 42}
          textAnchor='middle'
          dominantBaseline='middle'
          fontSize={22}
          fontWeight={500}
          className='fill-foreground'
        >
          {word}
        </text>
      </g>
    ))}
  </svg>
)

interface ErrorPageProps {
  status: number
  title: string
  description: string
}

export const ErrorPage = ({ status, title, description }: ErrorPageProps) => (
  <div className='flex flex-col items-center text-center py-12 md:py-20'>
    {status === 404 && (
      <Card className='w-full max-w-md mb-10'>
        <CardBody className='p-6 md:p-8'>
          <NotFoundTree />
        </CardBody>
      </Card>
    )}
    <Chip color={status === 404 ? 'primary' : 'danger'} variant='flat' className='mb-4'>
      Error {status}
    </Chip>
    <h1 className='text-4xl md:text-5xl font-bold mb-4'>{title}</h1>
    <p className='text-lg md:text-xl text-default-600 max-w-2xl mb-8'>{description}</p>
    <div className='flex flex-col sm:flex-row gap-4 justify-center'>
      <Button as={Link} to='/' color='primary' size='lg'>
        Back to Home
      </Button>
      <Button as={Link} to='/support' variant='bordered' size='lg'>
        Support &amp; Guides
      </Button>
    </div>
  </div>
)
