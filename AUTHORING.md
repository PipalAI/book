# Writing The Pipal Book

This guide is the contract for everyone who writes or builds part of the book, human or agent. Read it before you touch a chapter.

## What the book is for

A developer who has never seen Pipal should be able to read the first four chapters and explain, to a colleague, what runs where. A seasoned developer should be able to open any deep dive and find the mechanism, the file, and the function to read.

The book has two readers, and every chapter serves both:

- **The newcomer** knows some JavaScript and has used a chat assistant. They may not know what an agent harness, server-sent events, a Docker volume or SSH is. They read the main text, called the **tour**.
- **The seasoned developer** wants invariants, edge cases, ordering guarantees and file names. They open the **deep dives**.

A reader switches between the two with the depth control in the header. Nothing in the tour may depend on a deep dive.

## Ground truth

The book describes Pipal at one pinned revision, recorded in `src/data/book.ts` and in `.source/COMMIT`.

- `.source/pipal/` is a read-only snapshot of the Pipal repository at that revision. **This is the only source of truth.** Read it. Do not read the live checkout at `~/projects/pipal`: it moves, and it holds a private `data/` directory and `config.toml` that must never be opened or quoted.
- `.source/pi/` holds the README and type declarations for the six Pi packages Pipal pins (`pi-durable`, `pi-ai`, `pi-schema`, `pi-codemode`, `pi-mcp`, `chord`), plus any changelog and docs shipped with each package. `src/data/book.ts` records their release version and source commit. Do not repeat that release number in chapter prose. Cite a patch by its filename, which includes the version, and describe the behavior without labeling it with the release. For Pipal’s generation retry policy, read the Pi Durable patch in `.source/pipal/patches/` alongside `.source/pipal/packages/core/src/index.ts`.
- Pipal's own `docs/` (in the snapshot) are an excellent map. The project tools section of `docs/architecture.md` describes the local, SSH and Docker locations, while its startup and extension-default descriptions still reflect the earlier Docker-only setup. Check startup and grants against `main.ts`, `workspace-locations.ts` and `config.ts`. When prose in `docs/` and code disagree, follow the code and note the difference in your report.

Rules of evidence:

1. **Verify every behavioural claim in source before you write it.** A claim is anything a reader could act on: a default, a limit, an order of steps, a file path, a status code, what happens on failure. Find the line. If you cannot find it, leave the claim out.
2. **Cite the important ones.** Put a `<Source>` chip beside the claim, naming the file. A citation never carries a line number: lines move with every change to Pipal, and a stale number is worse than none. Name the function, constant or route in the sentence, so a reader can search the file for it. In tour text, use one citation per paragraph as a rule and two at most. Place them at the end and choose the file a curious reader should open first. A paragraph that only orients needs none. Deep dives carry the dense evidence. Citations are checked by a script.
3. **Quote code exactly.** A fenced block marked `source` must match the snapshot (see [Code](#code)). Use `// …` to elide. Never tidy, rename or "simplify" quoted code. If you want a simplified version, write an illustration and label it as one.
4. **Numbers come from code.** Timeouts, limits, sizes, counts, ports and version numbers are copied from the snapshot, never from memory.
5. **Say what you do not know.** Pi's internals beyond its README and types are outside the snapshot. Describe Pi by what its documentation and declarations say, and by how Pipal calls it.
6. **Research is read-only.** Do not start Pipal, run its tests, connect to any machine, or run Docker or SSH commands. Read files.
7. **No private details.** Write the checkout path as `~/projects/pipal`. No real usernames, hostnames, tokens, e-mail addresses or home directories, except the worked example given in a chapter brief.

## Voice

Write the way a patient senior engineer explains a system at a whiteboard: plain words, real names, one idea at a time. This passage, from Pipal's maintainer, is the register to match:

> **Where the files live.** Pipal itself runs on your Mac from `~/projects/pipal`. OrbStack also runs a small Linux computer on that same Mac, called `pipal-dev-check`. When you ask Developer to work on a project, Pipal connects to that Linux computer and runs commands in the folder you selected.
>
> **Where Docker fits.** A Pipal project is an ordinary folder. Docker comes in when you want to _run_ an app. For Discourse, Docker is running a container called `discourse_dev`. Inside that container, `/src` points to the same `discourse/` folder shown above. The database has its own Docker-managed storage. That's why you can close a chat, open another one on the same project, and find both your edits and the running app.

What makes it work, and what every chapter must do:

- **Start from where the reader stands.** "Pipal itself runs on your Mac." Name the place before the mechanism.
- **Use the real name of the thing.** `data/durable.sqlite`, not "the database". `POST /api/v1/conversations/:id/messages`, not "the message endpoint". A reader should be able to search the repository for any noun you use.
- **Plain word first, term second.** "Pipal writes your message to disk before it replies. That write is called *admission*." Then use the term consistently and never swap in a synonym.
- **Say why.** "That's why you can close a chat…" Every mechanism earns its place by the problem it solves. If you describe a check, say what goes wrong without it.
- **One idea per paragraph, short paragraphs.** Three to five sentences. A lead-in in bold is welcome when a section answers a question (**Where Docker fits.**).
- **Show, then tell.** Put the folder tree, the diagram or the walkthrough before the paragraph that explains it.
- **Address the reader as "you".** Use "we" only for "let's follow this together".

Avoid:

- Hype and filler: *powerful, robust, seamless, elegant, simply, just, obviously, of course, leverage, delve, dive in, under the hood, at its core, in a nutshell, it's worth noting, in the world of, game-changer*.
- Framing a point by denying something nobody claimed ("This is not just a queue, it is…"). State the point.
- Lists of three for rhythm. List what there is.
- Em dashes as a habit. Use a full stop or a comma. At most one per page.
- Rhetorical questions as section openers, more than once per chapter.
- Summaries that repeat the paragraph above them.
- Sentences copied from Pipal's `docs/`. Use them for facts, then explain in your own words for this audience.
- Jokes that need the reader to know the answer already.

Analogies are welcome when they carry structure, and only once each. Mark one with a `plain` callout, keep it to a few sentences, and always follow it with the real mechanism. Good: *a container per call is a clean room built for one job and demolished afterwards; the volume is the one filing cabinet that gets wheeled back in each time.* Bad: anything that needs a second analogy to explain the first.

British or American spelling: American, to match Pipal's docs. Use "sign in", "set up" (verbs), "sign-in", "setup" (nouns).

## Anatomy of a chapter

A chapter is one file, `src/content/chapters/<slug>.mdx`. Its title, part, level and one-line summary live in `src/data/book.ts`; do not repeat them in the file and do not write an `# h1`.

```mdx
---
terms:
  - id: admission
    term: Admission
    definition: The moment Pipal commits your message, the task that will answer it, and its deadline to SQLite in one transaction, before it replies 202.
---

<Lede>
You type a sentence and press Send. Before the first word comes back, your message has been
written to disk, given a deadline and handed to a scheduler. This chapter follows it.
</Lede>

<Learn>
- Which process receives the message, and what it checks first
- Why the reply survives a closed tab
- Where to look in the source for each hop
</Learn>

## A section heading that says something

…tour prose, figures, callouts…

<DeepDive title="Why admission runs twice when you attach a file">
…mechanism, edge cases, citations…
</DeepDive>

<Recap>
- One sentence per idea the reader should now own.
</Recap>

<Quiz questions={[ … ]} />
```

Every chapter has, in this order: a `<Lede>`, a `<Learn>` list of three or four outcomes, the body, a `<Recap>`, and a `<Quiz>` of three questions. The page layout adds the title block, reading time, the list of source files from `book.ts`, and previous/next links.

Guidance:

- **Length.** Tour: 900 to 1,600 words. Deep dives: 300 to 1,200 words in total, split across two to five blocks. A beginner chapter sits at the short end and leans on figures. Do not pad. A chapter that is done at 800 words is done.
- **Headings.** `##` for sections, `###` sparingly. A heading states a fact or names a thing ("One process, three jobs"), not a topic ("Overview").
- **Figures.** At least two per chapter. Choose the component that teaches the idea (see below). An interactive figure must teach something a paragraph cannot: an order of events, a containment, a choice with consequences. If a table does it, use a table.
- **Registers.** A chapter in one voice from top to bottom is tiring. Use a `key` callout for the idea the reader must leave with (one or two per chapter), a `plain` callout when an analogy carries the structure, a `try` callout when there is something safe to run or look at, and three or four `<Aside>` margin notes for short definitions, numbers and pointers. Moving a definition out of a sentence and into the margin usually fixes the sentence.
- **Opening.** The lede starts with a concrete moment or a concrete place. Not with a definition, not with "In this chapter".
- **Ending.** The last paragraph before the recap points forward: what question does this chapter leave open, and which chapter answers it. Link it.
- **Cross-links.** Link to another chapter the first time you lean on it: `[admission](/the-core-runtime/#admission)`. Links are root-relative with a trailing slash and are checked against `book.ts`.
- **Glossary.** Define a term in `terms` in the first chapter (in book order) that introduces it, in one sentence a newcomer can read alone. Mark its first use in each chapter with `<Term id="…">`. If another chapter already defines the term, just use `<Term>`.
- **Quiz.** Questions test understanding, not recall. "Your laptop sleeps for an hour in the middle of a reply. What does the browser show when you open it?" beats "What is the default timeout?" Each has three or four options, exactly one right, and a `why` that teaches.

### What goes in the tour, what goes in a deep dive

| Tour | Deep dive |
| --- | --- |
| What happens and why | Exactly how, in which function |
| The common path | Edge cases, races, failure paths |
| Defaults | Ranges, limits, how to change them |
| Names of files and folders | Function names, citations and quoted code |
| One sentence on a trade-off | The alternatives and what each would cost |

When in doubt: if a newcomer needs it to follow the next section, it is tour. Otherwise it is a deep dive.

## Components

All of these are available in every chapter with no import. Props that take data are plain JavaScript values. Define larger data with `export const` at the top of the MDX file, below the frontmatter.

Strings marked *rich* accept a small inline subset: `` `code` ``, `**strong**`, `*emphasis*`, and `[links](/slug/)`. Nothing else: no HTML, no block elements, no nested lists.

A `layer` is one of `browser`, `server`, `core`, `pi`, `store`, `outside`, `sandbox`, `devbox`. Layers have fixed colours (see `src/styles/tokens.css`), and the same thing has the same colour in every figure in the book:

| Layer | What it stands for |
| --- | --- |
| `browser` | The Svelte workspace running in a browser tab |
| `server` | The Hono host process, `packages/server`, and Bash spawned on This machine |
| `core` | Pipal's own rules, `packages/core` |
| `pi` | Pi Durable and Pi AI |
| `store` | Host files on disk, including SQLite files, uploads, keys and local project folders |
| `outside` | Model providers, GitHub, the public internet |
| `sandbox` | Docker containers and volumes |
| `devbox` | The persistent development machine reached over SSH |

### Prose components

| Component | Use |
| --- | --- |
| `<Lede>…</Lede>` | The opening paragraph or two. Set larger, with a drop cap. |
| `<Learn>` list `</Learn>` | "In this chapter": three or four outcomes as a Markdown list. |
| `<Callout type="key" title="…">` | **Key idea.** The one sentence to remember. At most two per chapter. |
| `<Callout type="plain">` | **In plain words.** An analogy, followed by the real mechanism. |
| `<Callout type="gotcha">` | **Watch out.** A surprise that costs people time. |
| `<Callout type="try">` | **Try it.** Commands a reader can run against their own checkout. Every command must be safe and verified against source. |
| `<Callout type="history">` | **Why it is this way.** A design decision and its cost. |
| `<Callout type="note">` | Anything else that must stand apart. Use rarely. |
| `<DeepDive title="…">` | A deep dive. Collapsed in tour mode, open in deep-dive mode. The title is a full phrase that tells a reader whether to open it. |
| `<Aside>…</Aside>` | A margin note: a definition, a number, a pointer. One to three sentences. Sits in the right margin on wide screens. |
| `<Figure caption="…" wide>` | Wraps any figure or widget. Numbers it and sets the caption. `wide` lets it break out of the text column. Every figure has a caption that says what to notice. |
| `<Source file="packages/core/src/index.ts" />` | A citation chip that links to the file at the pinned revision on GitHub and carries no line number. Optional `label` replaces the default text (the file's base name). `repo="pi"` cites a Pi package’s `README.md`, `CHANGELOG.md`, or a file under its `docs/`, by its path in the Pi repository, for example `packages/durable/README.md`. Built files such as `dist/*.d.ts` are absent from that repository and cannot be cited. |
| `<Term id="admission">admission</Term>` | First use of a glossary term in a chapter. Shows the definition on hover and focus, and links to the glossary. |
| `<Layer name="pi">Pi Durable</Layer>` | An inline chip in a layer's colour. Use it when prose refers to a box in a nearby figure. |
| `<Kbd>⌘K</Kbd>` | A key. |
| `<Recap>` list `</Recap>` | The closing summary. |

### Code

````mdx
```ts title="packages/core/src/index.ts" source
function exclusive<T>(operation: () => Promise<T>) {
  const result = line.then(operation);
  line = result.catch(() => {});
  return result;
}
```
````

- `title` is the path in the Pipal repository. A bare `source` marks the block as quoted from that file. The frame links to the file on GitHub by itself.
- The checker removes all whitespace from the excerpt and from the file, and requires the excerpt to appear there. So you may re-wrap long lines and drop indentation, and nothing else. Elide with a line containing only `// …` (or `# …` in shell, TOML and YAML). Each piece between elisions must appear, in order.
- Keep excerpts under 25 lines. Pipal's source has long lines; wrap them at about 88 columns.
- A block with no `source` is an illustration. Give it a `title` that says so (`title="Illustration: what a snapshot looks like"`), or let it be an obvious shell command. Never present invented code as Pipal's.
- Shell commands a reader runs: `sh`. Output: `text`.

### Interactive figures

Each takes an `id` (unique in the chapter, used for anchors) and a `title`. All of them render their full content as static HTML first, so they work without JavaScript, in print, and in search.

**`<Walkthrough>`** steps through a sequence of messages between actors. Use it whenever order matters.

```mdx
export const send = {
  lanes: [
    { id: 'tab', label: 'Browser', layer: 'browser', sub: 'App.svelte' },
    { id: 'hono', label: 'Hono', layer: 'server', sub: 'app.ts' },
    { id: 'core', label: 'Core', layer: 'core', sub: 'index.ts' },
    { id: 'db', label: 'durable.sqlite', layer: 'store' }
  ],
  steps: [
    { from: 'tab', to: 'hono', label: 'POST /conversations/42/messages',
      title: 'The browser posts your text',
      body: 'The body is `{text, requestId}`. The **request ID** is a random string the browser invents, so a retry can be told apart from a second message.' },
    { from: 'core', to: 'core', label: 'exclusive()', kind: 'self',
      title: 'Core takes its turn in the admission queue',
      body: '…',
      code: { lang: 'ts', file: 'packages/core/src/index.ts', text: 'function exclusive<T>(…) { … }' } }
  ]
};

<Figure caption="One message, from keypress to commit." wide>
  <Walkthrough id="send" title="Sending a message" {...send} />
</Figure>
```

- `lanes`: three to seven actors, left to right, each `{ id, label, layer, sub? }`. Keep `label` to one or two words and `sub` to a short file name (`app.ts`, not `packages/server/src/app.ts`): long ones are cut off with an ellipsis. With six or seven lanes, put the figure in `<Figure wide>`.
- `steps`: each `{ from, to, label, title, body, kind?, code?, note? }`. `label` sits on the arrow (short). `title` and `body` (*rich*) fill the card under the diagram. `kind` is `call` (default), `reply` (dashed, returning), `event` (pushed without being asked, such as a stream frame), `self` (`from` equals `to`: the actor does something internally) or `store` (a write to disk). `code` shows an excerpt; when it has a `file` it is checked like a fenced block. `note` is one line of small print.
- `scenarios` replaces `steps` when the same actors play out more than one story: `[{ id, label, steps }]`. The reader switches between them with tabs. Use it for "what if the host dies here?".
- Eight to fourteen steps is a good length. Past sixteen, split the figure.

**`<Explorer>`** draws nested boxes: machines that contain processes that contain modules, or folders that contain files. The reader selects a box to read about it. Use it to answer "where does this live?".

```mdx
<Explorer id="places" title="Where things run" root={{
  id: 'mac', label: 'Your computer', kind: 'machine', row: true,
  body: 'Everything below runs here unless a box says otherwise.',
  children: [
    { id: 'node', label: 'Pipal', tag: 'one Node.js process', kind: 'process', layer: 'server',
      body: 'Started by `pnpm start`. Listens on `127.0.0.1:8080`.',
      children: [ … ] },
    { id: 'data', label: 'data/', tag: 'private folder', kind: 'folder', layer: 'store', path: '~/projects/pipal/data', body: '…' }
  ]
}} relations={[
  { from: 'node', to: 'data', label: 'reads and writes' }
]} />
```

- A region is `{ id, label, tag?, kind?, layer?, path?, body?, children?, row? }`. `tag` is a small caption above or beside the label. `kind` picks an icon: `machine`, `process`, `folder`, `file`, `service`, `network`, `container`, `person`. `path` is shown in monospace. `body` is *rich*. `row: true` lays children side by side when there is room.
- `relations` are shown for the selected box ("talks to …") and highlight the other end. They are not drawn as lines.
- `start` is the id selected at first. Nest at most four levels. Ten to twenty-five boxes in total.

**`<FileTree>`** is a folder tree with a note on each line, like a commented `tree` listing. Use it for directories.

```mdx
<FileTree id="data-dir" title="The data directory" root={[
  { name: 'data/', kind: 'dir', open: true, note: 'private to the Pipal process, mode 0700', children: [
    { name: 'durable.sqlite', layer: 'store', note: 'every conversation', body: 'Pi Durable owns this file. …' },
    { name: 'owner.sqlite', layer: 'store', note: 'the lock that says "one Pipal at a time"' }
  ] }
]} />
```

- A node is `{ name, kind?, note?, body?, layer?, open?, children? }`. `kind` is `dir` or `file` (default: `dir` when it has children). `note` is always visible and short. `body` (*rich*) appears when the line is selected.

**`<Anatomy>`** annotates a command, a config file or a JSON payload piece by piece.

```mdx
<Anatomy id="docker-create" title="The container Pipal creates for one Bash call" lang="sh" parts={[
  { text: 'docker create ' },
  { text: '--network=none', id: 'net', label: 'No network', body: 'Bash and the file tools run offline. …' },
  { text: ' \\\n  ' },
  { text: '--read-only', id: 'ro', label: 'Read-only root', body: '…' }
]} />
```

- `parts` are concatenated to form the text. A part with `id`, `label` and `body` (*rich*) is a hotspot. Include newlines and indentation in the plain parts.
- `source: { file }` on the component marks the whole text as an excerpt to be checked.

**`<Compare>`** sets alternatives side by side.

```mdx
<Compare id="backends" title="Three ways to reach a project"
  columns={[
    { id: 'read', label: 'Host reader', sub: 'pipal.project-read', layer: 'server' },
    { id: 'docker', label: 'Docker', sub: 'Docker project', layer: 'sandbox' },
    { id: 'dev', label: 'Development workspace', sub: 'This machine or SSH machine' }
  ]}
  rows={[
    { label: 'Can it write files?', cells: { read: { text: 'No', tone: 'no' }, docker: { text: 'Yes, after approval', tone: 'yes' }, dev: { text: 'Yes, after approval', tone: 'yes' } } },
    { group: 'Network', label: 'Project network access', cells: { read: 'No shell tool', docker: { text: 'Bash and file calls run offline. Opt-in `git_clone` uses a networked stage.', tone: 'partial' }, dev: 'Bash uses the selected account’s network access' } }
  ]} />
```

- A cell is a *rich* string or `{ text, tone }` with `tone` one of `yes`, `no`, `partial`, `warn`. `group` on a row starts a labelled group. On a phone, the reader picks one or two columns to view.
- Omit `layer` for a column spanning multiple layers, such as a development workspace that covers both This machine and SSH machine.
- Optional `filters: [{ id, label }]` with `tags: [id]` on rows adds filter chips.
- A comparison with three or more columns belongs in `<Figure wide>`.

**`<Quiz>`** closes every chapter.

```mdx
<Quiz questions={[
  { q: 'You close the tab halfway through a reply. What happens to the run?',
    options: ['It is cancelled', 'It keeps going on the server', 'It pauses until you return'],
    answer: 1,
    why: 'Closing the tab only ends the browser’s watch. The run belongs to the host process, which never learns or cares that nobody is looking.' }
]} />
```

**`<StreamPlayer>`** replays a scripted event stream beside the screen it produces. It belongs to the chapter on live streams; its props are documented in the component.

### Your own figure

When no component fits, draw an inline SVG inside `<Figure>`. Use only token variables for colour (`var(--layer-pi)`, `var(--ink)`, `var(--rule)`), `font-family: var(--font-ui)` for labels, a `viewBox`, `role="img"` and an `aria-label` that describes the picture. It must read well at 360 pixels wide and in the dark theme. Keep it simple enough to be right.

## Project layout

```text
src/data/book.ts              the spine: parts, chapters, the pinned Pipal revision
src/content/chapters/*.mdx    one file per chapter
src/components/mdx/           components available inside chapters
src/components/interactive/   the Svelte islands behind the interactive figures
src/layouts/, src/pages/      the shell: cover, contents, part openers, chapter pages, glossary
src/styles/tokens.css         design tokens. Colours, type and spacing come from here only
scripts/                      checks and tools
.source/                      read-only snapshot of Pipal and Pi (not committed)
```

## Checks

```sh
pnpm build          # build the site and the search index
pnpm check          # types, then the book checks below
pnpm check:book     # citations, excerpts, links, chapter anatomy
pnpm shoot <path>   # screenshot built pages, light and dark, desktop and phone
```

A chapter is finished when:

1. `pnpm check:book` reports nothing for it and `pnpm build` succeeds.
2. Every claim was verified in `.source/`, and the important ones carry a `<Source>`.
3. It has the full anatomy: lede, learn, body with at least two figures, recap, quiz.
4. You have reread it once as the newcomer (is any term used before it is explained?) and once as the seasoned developer (is anything vague where the code is precise?).

## Reviewing a chapter

A chapter is checked by someone who did not write it, and who assumes nothing in it is true until they have seen it in `.source/`. Every chapter in the first edition was fact-checked this way, and the checks found real errors: an arrow from the wrong actor, a condition stated too broadly, a number without its unit.

Work from top to bottom and check every statement a reader could act on:

1. **Prose.** Every default, limit, range, unit, timeout, path, file mode, status code and name. Every "first… then…". Every "always", "never" and "only". Every statement about failure, restart or crash.
2. **Figure data.** This is where errors hide. Every Walkthrough step (who calls whom, in what order), every Explorer box and relation, every FileTree note, every Anatomy annotation, every Compare cell.
3. **Quiz.** The marked answer is right, the others are wrong, and the explanation is true.
4. **Citations.** Each `<Source>` names a file that supports the sentence. Open it and find the function the sentence describes.
5. **Illustrations.** Fenced code or JSON without the bare `source` marker is labelled as an illustration and uses real field, route and option names.

Fix an error with the smallest edit that makes the sentence true. Remove or narrow a claim the snapshot cannot support. One exception: material the maintainer supplied about their own setup, such as the worked example in “Where everything lives and runs” and “The development workspace”, stays as given and is introduced as theirs. General statements about how Pipal behaves must still rest on the code.

## Repository rules

- Create a Git commit only when the user explicitly asks for one.
- Commit messages follow Pipal's convention: a lowercase type, an optional scope, a colon, and a short imperative subject, such as `docs(trunk): explain the admission queue`.
- Do not add dependencies without asking. The network may be unavailable.
