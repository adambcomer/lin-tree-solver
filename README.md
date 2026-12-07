# Linguistics Tree Solver

## About:

This tool automatically builds linguistics syntax trees.

A major goal of this tool is to accept a broad set of syntax rules. Nearly every textbook has
different rules and standards. I want others to be able to add/modify the rules to work for them.

I have included annotated sentences and syntax rules from _Syntax: A Generative Introduction, Third
Edition, by Andrew Carnie_ as three starting presets: Basic Syntax, X-Bar Theory, and the DP
Hypothesis.

[Website](https://lin-tree-solver.adambcomer.com)

![Syntax tree for the sentence "The small dog quickly ran home to his owner"](images/tree.jpeg)

## Tutorial:

Pick a preset on the home page to create a new workspace. The builder walks you through three steps.

### 1. Build Rule Set

The presets give you a basic set of syntax rules to construct a tree, but you can modify the rules
to construct nearly any syntax tree.

A Rule Set consists of three parts: Parts of Speech, Root Tags, and Syntax Rules. Parts of Speech
represent each atomic unit of your sentence. In English, this is commonly a word, possessive, or
tense modifier, but your language might differ. Root Tags are the Syntax Rules or Parts of Speech
that tell the solver where to start, e.g. `CP` for a full sentence or `NP` for a lone noun phrase.
Syntax Rules are the EBNF-like grammar for your language.

#### Grammar:

- `A`: Required Part of Speech or Syntax Rule
- `{A/B}`: Set (exactly one of A or B)
- `(A)`: Optional (one or none)
- `({A/B})`: Optional Set (one or none of A or B)
- `(A+)`: Optional Repeated (none, one, or more)

For example, `VP → (AdvP+) {V/V_Conj} (NP) (PP+)` means a VP has optional leading adverbs, a
required verb, an optional NP, and optional trailing PPs.

**Note:** Names of Parts of Speech and Syntax Rules may only contain letters and underscores. For
example, X-Bar levels are written as `N_bar` rather than `N'`.

### 2. Annotate Sentence

Type your sentence into the Sentence box. It is automatically split into words by spaces. Under each
word are all of the Parts of Speech from your Rule Set. Click a Part of Speech to toggle it for that
word. The solver will find trees that satisfy these annotations.

**Note:** You can select multiple Parts of Speech for a single word. At first, this may seem
strange. How can a word be a Noun, Verb, and Adjective at the same time? But what if we don't know
what Part of Speech a word is? A word with multiple Parts of Speech represents our uncertainty or
lack of knowledge. The solver uses that uncertainty to work out all possible trees that satisfy the
other constraints.

### 3. View Syntax Trees

Trees are computed automatically as you edit. The Tree Viewer shows every tree that satisfies the
Rule Set and annotations. Use the arrows to page through them and the magnifying glasses to zoom. If
no tree fits, the viewer shows which word the parser got stuck on and which Parts of Speech it
expected there.

## FAQ:

### Why are a few of the syntax rules slightly different from the textbook?

The textbook has some rules that don't work well with parsers, so I modified them to work as the
author intended. For example, the textbook has the X-Bar rule N' → N' (PP). This rule can be
satisfied by an infinite chain of N's. Intuitively, we know that the shortest possible tree is the
desired result, but the computer doesn't know that when it searches for every possible tree. I
changed some rules so the parser gives the desired trees, instead of copying the textbook rules
exactly.

### Can I save a picture of the parsed trees?

Yes. In the Tree Viewer, click the Save Image button in the top right. It saves the current tree as
a PNG.

### How do I share my Sentence/Syntax Rules with a friend?

Copy the URL from your browser's address bar and share it with your friends. Each workspace stores
its Syntax Rules, sentence, and Part of Speech annotations, and changes are saved automatically.

**Note:** Workspaces are stored on a central server and can be opened by anyone with the Workspace
ID in the URL. The syntax rules, sentence, and annotations can be overwritten by anyone with the
Workspace ID.

### Is this project open source?

Yes. You can view the code at my [GitHub Repository](https://github.com/adambcomer/lin-tree-solver).
Contributions are always welcome.

### Can I use this tool on my university linguistics syntax assignments?

This tool can solve many questions on introductory linguistics syntax assignments. If you are
worried about committing an academic offence, I would recommend solving the trees by hand instead of
using this tool.

## Development:

Requires Node.js 26 and [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm dev        # http://localhost:3000, data stored in ./database.sqlite
```

| Command                             | Description                                                       |
| ----------------------------------- | ----------------------------------------------------------------- |
| `pnpm build`                        | Generate route types, typecheck, and build                        |
| `pnpm preview`                      | Build and run the production server locally                       |
| `pnpm lint` / `pnpm lint:check`     | Lint with oxlint (fix / check only)                               |
| `pnpm format` / `pnpm format:check` | Format with oxfmt (fix / check only)                              |
| `pnpm proto`                        | Regenerate the protobuf bundle after editing `repo/proto/*.proto` |

The server needs `DATABASE_PATH` set to the SQLite file path. The `pnpm` scripts set it for you. The
tables are created on startup.

### Docker

A Docker image is published for each release tag:

```sh
docker run -p 3000:3000 -v ./data:/data -e DATABASE_PATH=/data/database.sqlite \
  ghcr.io/adambcomer/lin-tree-solver
```

## Resources:

- Email: [adambcomer@gmail.com](mailto:adambcomer@gmail.com)
- Project Site: [Project Site](https://lin-tree-solver.adambcomer.com/)
- Support Guides: [Support](https://lin-tree-solver.adambcomer.com/support)
