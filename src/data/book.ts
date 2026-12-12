/**
 * The spine of the book: its parts, its chapters, and the Pipal revision it describes.
 *
 * Navigation, the table of contents, previous/next links, part openers and the link
 * checker all read this file. A chapter's prose lives in src/content/chapters/<slug>.mdx.
 * Slugs are permanent: other chapters link to them.
 */

/** The Pipal revision every explanation and source link in this book refers to. */
export const pipal = {
  name: 'Pipal',
  version: '0.1.0',
  website: 'https://www.pipalai.org/',
  repo: 'https://github.com/PipalAI/pipal',
  commit: '1d1e872c706aa51a95bc3b4d5c17991fb1ae5c50',
  commitDate: '2026-12-12',
  /** Pi packages pinned by Pipal's pnpm catalog. */
  pi: { version: '1.9.0', repo: 'https://github.com/earendil-works/pi', commit: '1a6ac0bd5f435e21e35f1f9314ac24765664820d' }
} as const;

export const book = {
  title: 'The Pipal Book',
  subtitle: 'How a small, durable AI harness works, from one message to the machine room.',
  description:
    'A guided, illustrated tour of Pipal’s architecture: Pi underneath, Hono at the door, Svelte in the browser, and a workspace you choose where the agent works.'
} as const;

/** One colour per place where something runs or lives. Mirrors --layer-* in tokens.css. */
export const layers = {
  browser: { label: 'Browser', what: 'The Svelte workspace in your tab' },
  server: { label: 'Server', what: 'Hono and the host process: packages/server' },
  core: { label: 'Core', what: 'Pipal’s own rules: packages/core' },
  pi: { label: 'Pi', what: 'The harness underneath: Pi Durable and Pi AI' },
  store: { label: 'Disk', what: 'SQLite files, uploads, tokens and keys' },
  outside: { label: 'Outside', what: 'Model providers and the public internet' },
  sandbox: { label: 'Docker', what: 'Containers and volumes' },
  devbox: { label: 'Dev machine', what: 'The persistent development machine reached over SSH' }
} as const;
export type LayerName = keyof typeof layers;

export type Level = 'beginner' | 'intermediate' | 'advanced';

export interface Part {
  id: string;
  /** Roman numeral shown on the part opener. */
  numeral: string;
  /** The tree word: Seed, Roots, Trunk, Leaves, Branches, Ground, Tending. */
  name: string;
  /** What the part is about, in plain words. */
  title: string;
  blurb: string;
}

export interface Chapter {
  slug: string;
  part: Part['id'];
  title: string;
  /** One sentence for the table of contents and link previews. */
  summary: string;
  level: Level;
  /** Where a writer starts reading. Paths are relative to the Pipal checkout. */
  sources: string[];
}

export const parts: Part[] = [
  {
    id: 'seed', numeral: 'I', name: 'Seed', title: 'Start here',
    blurb: 'The whole idea in four short chapters: what Pipal is, who is in the cast, how the repository is laid out, and where every piece lives and runs.'
  },
  {
    id: 'roots', numeral: 'II', name: 'Roots', title: 'Built on Pi',
    blurb: 'Pipal stands on Pi, an agent harness that writes everything down before it acts. Learn what Pi gives you for free, how that makes a conversation durable, and what Pipal adds on top.'
  },
  {
    id: 'trunk', numeral: 'III', name: 'Trunk', title: 'The life of a message',
    blurb: 'Press Send and follow the message through the browser, Hono, the core runtime, Pi and SQLite, then back to your screen as a stream.'
  },
  {
    id: 'leaves', numeral: 'IV', name: 'Leaves', title: 'The Svelte workspace',
    blurb: 'The part you can see. How the browser client is put together, how it stays in step with the server, and how to extend it.'
  },
  {
    id: 'branches', numeral: 'V', name: 'Branches', title: 'What the assistant can do',
    blurb: 'Follow the assistant from its model and tools to delegated work, shared files, scheduled prompts, Telegram messages and chat search.'
  },
  {
    id: 'ground', numeral: 'VI', name: 'Ground', title: 'Where the agent works',
    blurb: 'When the assistant reads a file or runs a command, where does that happen? On the machine that runs Pipal, on another machine over SSH, or in a sealed Docker container. You choose the location, and each chat keeps the one it started with.'
  },
  {
    id: 'tending', numeral: 'VII', name: 'Tending', title: 'Running Pipal',
    blurb: 'Configuring, deploying, securing, recovering and changing Pipal. The chapters you will come back to.'
  },
  {
    id: 'appendix', numeral: '', name: 'Appendix', title: 'Reference',
    blurb: 'Pages to look things up in.'
  }
];

export const chapters: Chapter[] = [
  // ---- I · Seed -------------------------------------------------------
  {
    slug: 'meet-pipal', part: 'seed', title: 'Meet Pipal', level: 'beginner',
    summary: 'What Pipal is, what it is not, and the one promise it makes: your conversation outlives the tab and the process.',
    sources: ['README.md', 'package.json', 'packages/server/src/main.ts', 'packages/web/src/App.svelte', 'packages/core/src/index.ts', 'packages/server/src/workspace-locations.ts']
  },
  {
    slug: 'the-cast', part: 'seed', title: 'The cast', level: 'beginner',
    summary: 'Pi, Hono, Svelte, SQLite and Docker. Who does which job, and why each one is here.',
    sources: ['package.json', 'pnpm-workspace.yaml', 'packages/core/package.json', 'packages/server/package.json', 'packages/web/package.json', 'packages/server/src/workspace-locations.ts', 'packages/server/src/development-workspace.ts', 'packages/server/src/project-tool-definitions.ts', 'packages/core/src/hosted-search.ts', 'packages/server/src/public-web.ts', 'packages/server/src/mcp.ts', 'docs/adr-runtime.md', 'packages/server/src/conversation-events.ts']
  },
  {
    slug: 'tour-of-the-repo', part: 'seed', title: 'A tour of the repository', level: 'beginner',
    summary: 'Three packages, two seams between them, and how to find the file that does a thing.',
    sources: ['packages/core/package.json', 'packages/core/src/index.ts', 'packages/server/src/main.ts', 'packages/server/src/workspace-locations.ts', 'packages/server/src/project-tool-definitions.ts', 'packages/server/src/public-web.ts', 'packages/web/src/main.ts', 'packages/web/src/lib/DeveloperWorkspace.svelte', 'packages/web/src/lib/workspace-choice.ts', 'agents/', 'branding/README.md', 'config.example.toml', 'tests/', 'tsconfig.base.json', 'packages/server/src/request-guards.ts', 'packages/server/src/telegram.ts', 'packages/core/src/direct-messages.ts']
  },
  {
    slug: 'where-everything-lives', part: 'seed', title: 'Where everything lives and runs', level: 'beginner',
    summary: 'Your machine, one Node.js process, a private data folder, a model in the cloud, and the places an agent is allowed to touch.',
    sources: ['packages/server/src/main.ts', 'packages/core/src/store-lock.ts', 'packages/server/src/images.ts', 'packages/server/src/uploads.ts', 'packages/server/src/auth.ts', 'packages/server/src/workspace-locations.ts', 'packages/server/src/project-shell.ts', 'packages/server/src/public-web.ts', 'packages/server/src/development-workspace.ts', 'packages/server/src/development-runner.mjs', 'docs/development-workspace-comparison.md', 'packages/server/src/conversation-events.ts', 'packages/server/src/local-background-jobs.ts', 'packages/server/src/local-background-worker.mjs']
  },

  // ---- II · Roots -----------------------------------------------------
  {
    slug: 'what-pi-gives-you', part: 'roots', title: 'What Pi gives you', level: 'beginner',
    summary: 'The harness underneath: conversations, tasks, tools, and a common API for chat models.',
    sources: ['node_modules/@earendil-works/pi-durable/README.md', 'node_modules/@earendil-works/pi-ai/README.md', 'node_modules/@earendil-works/chord/README.md', 'node_modules/@earendil-works/pi-schema/README.md', 'node_modules/@earendil-works/pi-codemode/README.md', 'node_modules/@earendil-works/pi-mcp/README.md', 'pnpm-workspace.yaml', 'patches/pi-durable-1.9.0-generation-retry.patch', 'docs/adr-runtime.md']
  },
  {
    slug: 'durable-by-default', part: 'roots', title: 'Durable by default', level: 'intermediate',
    summary: 'Commit first, then act. How a reply survives a closed tab, a restart, and a crash in the middle of a sentence.',
    sources: ['packages/core/src/index.ts', 'packages/core/src/store-lock.ts', 'packages/core/test/runtime.test.ts', 'patches/pi-durable-1.9.0-generation-retry.patch', 'packages/core/test/generation-retry.test.ts', 'tests/recovery.test.ts', 'tests/recovery-worker.ts', 'packages/server/src/public-web.ts', 'docs/adr-runtime.md', 'docs/architecture.md', 'packages/server/src/conversation-events.ts']
  },
  {
    slug: 'what-pipal-adds', part: 'roots', title: 'What Pipal adds to Pi', level: 'intermediate',
    summary: 'The distance between a library and a product, feature by feature.',
    sources: ['packages/core/src/index.ts', 'packages/core/src/view.ts', 'packages/core/src/web-artifacts.ts', 'packages/core/src/contracts.ts', 'packages/core/src/hosted-search.ts', 'packages/server/src/main.ts', 'packages/server/src/app.ts', 'packages/server/src/workspace-locations.ts', 'packages/server/src/project-coding.ts', 'packages/server/src/public-web.ts', 'packages/server/src/mcp.ts', 'agents/chat.md', 'docs/architecture.md', 'packages/server/src/conversation-events.ts', 'packages/core/src/message-delivery.ts', 'packages/core/src/direct-messages.ts']
  },

  // ---- III · Trunk ----------------------------------------------------
  {
    slug: 'follow-one-message', part: 'trunk', title: 'Follow one message', level: 'beginner',
    summary: 'Press Send and watch every hop, from the keypress to the last streamed word.',
    sources: ['packages/web/src/App.svelte', 'packages/web/src/lib/api.ts', 'packages/web/src/lib/watch-conversation.ts', 'packages/web/src/lib/transcript.svelte.ts', 'packages/server/src/app.ts', 'packages/core/src/index.ts', 'packages/core/src/view.ts', 'packages/server/src/request-guards.ts', 'packages/server/src/conversation-events.ts']
  },
  {
    slug: 'the-hono-server', part: 'trunk', title: 'The Hono server', level: 'intermediate',
    summary: 'Startup, the middleware chain, the routes, and two ways to sign in.',
    sources: ['packages/server/src/start.mjs', 'packages/server/src/main.ts', 'packages/server/src/mcp.ts', 'packages/server/src/public-web.ts', 'packages/server/src/workspace-locations.ts', 'packages/core/src/index.ts', 'packages/server/src/app.ts', 'packages/server/src/request.ts', 'packages/server/src/auth.ts', 'packages/server/src/passkeys.ts', 'packages/server/src/passkey-store.ts', 'packages/server/src/config.ts', 'packages/server/src/request-guards.ts', 'packages/server/src/routine-routes.ts', 'packages/server/src/conversation-events.ts', 'packages/server/package.json', 'packages/server/test/app.test.ts', 'packages/server/src/telegram.ts']
  },
  {
    slug: 'the-core-runtime', part: 'trunk', title: 'The core runtime', level: 'advanced',
    summary: 'Admission, limits and deadlines: the rules that keep runs orderly.',
    sources: ['packages/core/src/index.ts', 'packages/core/src/turn-budget.ts', 'packages/core/src/request-time.ts', 'packages/core/src/web-artifacts.ts', 'packages/core/src/store-lock.ts', 'packages/core/src/errors.ts', 'packages/core/src/contracts.ts', 'packages/core/src/view.ts', 'packages/core/src/hosted-search.ts', 'packages/core/test/runtime.test.ts', 'packages/server/src/app.ts', 'packages/server/src/config.ts', 'packages/server/src/main.ts', 'packages/server/src/public-web.ts', 'packages/server/src/project-tool-definitions.ts', 'packages/web/src/App.svelte']
  },
  {
    slug: 'live-streams', part: 'trunk', title: 'Live streams', level: 'intermediate',
    summary: 'Snapshots over server-sent events, deltas, and why reconnecting needs no cursor.',
    sources: ['packages/server/src/app.ts', 'packages/core/src/index.ts', 'packages/core/src/view.ts', 'packages/core/src/contracts.ts', 'packages/web/src/lib/watch-conversation.ts', 'packages/web/src/lib/transcript.svelte.ts', 'packages/web/src/lib/TranscriptView.svelte', 'packages/web/src/lib/status-text.ts', 'tests/sse-delta.test.ts', 'tests/browser/run-status.spec.ts', 'packages/server/src/request-guards.ts', 'packages/server/src/conversation-events.ts']
  },
  {
    slug: 'the-data-model', part: 'trunk', title: 'The data model', level: 'advanced',
    summary: 'What is inside durable.sqlite, which records are Pi’s and which are Pipal’s, and the IDs that tie them together.',
    sources: ['packages/core/src/view.ts', 'packages/core/src/contracts.ts', 'packages/core/src/index.ts', 'packages/core/src/turn-budget.ts', 'packages/core/src/routines.ts', 'packages/core/src/web-artifacts.ts', 'packages/core/src/workers.ts', 'packages/core/src/workspace-approval.ts', 'packages/server/src/workspace-locations.ts', 'packages/server/src/development-workspace.ts', 'docs/architecture.md', 'TODO.md', 'packages/core/src/direct-messages.ts', 'packages/core/src/routine-notifications.ts', 'packages/core/src/message-delivery.ts']
  },

  // ---- IV · Leaves ----------------------------------------------------
  {
    slug: 'the-svelte-workspace', part: 'leaves', title: 'The Svelte workspace', level: 'intermediate',
    summary: 'How Svelte renders the main chat and specialist transcripts with shared components, groups adjacent tool calls, and merges older pages.',
    sources: ['packages/web/src/main.ts', 'packages/web/src/App.svelte', 'packages/web/src/lib/Settings.svelte', 'packages/web/src/lib/DeveloperWorkspace.svelte', 'packages/web/src/lib/workspace-choice.ts', 'packages/web/src/lib/RuntimePicker.svelte', 'packages/web/src/lib/SidebarChatActions.svelte', 'packages/web/src/lib/CommandSwitcher.svelte', 'packages/web/src/lib/transcript.svelte.ts', 'packages/web/src/lib/TranscriptView.svelte', 'packages/web/src/lib/ToolGroup.svelte', 'packages/web/src/lib/ToolActivity.svelte', 'packages/web/src/lib/watch-conversation.ts', 'packages/web/src/lib/api.ts', 'packages/web/src/lib/drafts.ts', 'packages/web/src/lib/Markdown.svelte', 'packages/web/vite.config.ts', 'packages/web/index.html', 'packages/web/public/', 'branding/README.md', 'packages/server/src/conversation-events.ts', 'packages/web/src/lib/attachments.ts', 'tests/browser/chat.spec.ts', 'packages/web/src/lib/Access.svelte']
  },
  {
    slug: 'extending-the-ui', part: 'leaves', title: 'Extending the UI', level: 'intermediate',
    summary: 'Slots, commands and themes, with Shade as a worked example of workspace customization.',
    sources: ['packages/web/src/lib/load-ui-extensions.ts', 'packages/web/src/lib/ui-extensions.ts', 'packages/web/src/lib/extension-preferences.ts', 'packages/web/src/lib/Settings.svelte', 'packages/web/src/lib/ExtensionSlot.svelte', 'packages/web/src/extensions/prompt-starters/', 'packages/web/src/lib/appearance.ts', 'packages/web/src/appearance-init.js', 'packages/web/src/themes/', 'scripts/ui-extension.mjs', 'packages/web/vite.config.ts', 'docs/customization.md', 'packages/server/src/extensions.ts', 'packages/server/src/config.ts', 'packages/server/src/request-guards.ts', 'packages/server/src/conversation-events.ts', 'README.md']
  },

  // ---- V · Branches ---------------------------------------------------
  {
    slug: 'profiles-and-models', part: 'branches', title: 'The agent and models', level: 'beginner',
    summary: 'Shared Markdown instructions, saved model choices, ChatGPT sign-in, and thinking levels.',
    sources: ['agents/', 'packages/core/src/agent.ts', 'packages/core/src/index.ts', 'packages/core/src/request-time.ts', 'packages/core/src/models.ts', 'packages/core/src/hosted-search.ts', 'packages/core/src/credentials.ts', 'packages/core/src/chatgpt-callback.ts', 'packages/server/src/app.ts', 'packages/server/src/config.ts', 'packages/server/src/main.ts', 'packages/server/src/public-web.ts', 'packages/server/src/workspace-locations.ts', 'packages/server/src/provider-login.ts', 'packages/web/src/lib/RuntimePicker.svelte', 'packages/web/src/lib/workspace-choice.ts', 'packages/web/src/lib/Settings.svelte', 'packages/web/src/lib/ChatGPTLogin.svelte', 'packages/core/src/model-failure.ts', 'packages/core/src/contracts.ts']
  },
  {
    slug: 'tools-and-extensions', part: 'branches', title: 'Tools and extensions', level: 'intermediate',
    summary: 'How tools reach the model, who may call them, how to write your own, and how hosted search and public-web tools work.',
    sources: ['packages/server/test/extension-config.test.ts', 'packages/server/src/extensions.ts', 'packages/server/src/mcp.ts', 'packages/server/src/extension-names.ts', 'packages/server/src/config.ts', 'packages/server/src/main.ts', 'packages/server/src/public-web.ts', 'packages/server/src/workspace-locations.ts', 'packages/server/src/project-tool-definitions.ts', 'packages/server/src/project-coding.ts', 'packages/server/src/project-shell.ts', 'packages/server/src/system-diagnostics.ts', 'packages/server/src/diagnostics-command.ts', 'packages/server/src/clock.ts', 'examples/tools/clock.mjs', 'agents/chat.md', 'packages/core/src/index.ts', 'packages/core/src/turn-budget.ts', 'packages/core/src/request-time.ts', 'packages/core/src/workspace.ts', 'packages/core/src/hosted-search.ts', 'packages/core/src/hosted-search-adapter.ts', 'packages/core/src/hosted-search-capabilities.ts', 'packages/core/src/responses-search.ts', 'packages/core/src/deepseek-search.ts', 'packages/core/src/search-metadata.ts', 'docs/server.md', 'docs/customization.md']
  },
  {
    slug: 'mcp-tools', part: 'branches', title: 'Connecting tools with MCP', level: 'intermediate',
    summary: 'Follow a documentation lookup from a host grant through catalog search and a stateless tool call.',
    sources: ['packages/server/test/extension-config.test.ts', 'packages/server/src/mcp.ts', 'packages/server/src/mcp-config.ts', 'packages/server/src/config.ts', 'packages/server/src/main.ts', 'packages/core/src/agent.ts', 'packages/core/src/index.ts', 'docs/server.md', 'tests/mcp-fixture.ts', 'tests/mcp.test.ts', 'tests/recovery.test.ts', 'tests/recovery-worker.ts', 'node_modules/@earendil-works/pi-mcp/README.md', 'node_modules/@earendil-works/pi-durable/README.md']
  },
  {
    slug: 'delegation', part: 'branches', title: 'Delegation', level: 'intermediate',
    summary: 'Launch parallel children, inspect their work, wait for results, and cancel an assignment.',
    sources: ['packages/core/src/workers.ts', 'packages/core/test/delegation.test.ts', 'packages/core/src/contracts.ts', 'packages/server/src/app.ts', 'packages/core/src/web-artifacts.ts', 'packages/core/src/turn-budget.ts', 'packages/core/src/index.ts', 'packages/core/src/view.ts', 'agents/chat.md', 'packages/server/src/public-web.ts', 'packages/web/src/App.svelte', 'packages/web/src/lib/DelegateTranscript.svelte', 'packages/web/src/lib/TranscriptView.svelte', 'packages/web/src/lib/WorkspaceApproval.svelte']
  },
  {
    slug: 'files-and-artifacts', part: 'branches', title: 'Files in, artifacts out', level: 'intermediate',
    summary: 'Send images, PDFs and text files, then download published project files or open sandboxed HTML previews.',
    sources: ['packages/server/src/uploads.ts', 'packages/server/src/images.ts', 'packages/server/test/uploads.test.ts', 'packages/server/src/pdf.ts', 'packages/server/src/pdf-worker.ts', 'packages/web/src/lib/attachments.ts', 'packages/core/src/index.ts', 'packages/core/src/view.ts', 'packages/core/src/web-artifacts.ts', 'packages/server/src/project-coding.ts', 'packages/server/src/project-files.mjs', 'packages/server/src/app.ts', 'packages/web/src/lib/WebArtifact.svelte', 'tests/browser/patch-delivery.spec.ts']
  },
  {
    slug: 'routines', part: 'branches', title: 'Routines', level: 'intermediate',
    summary: 'Schedule a prompt, watch a local service for changes, and follow each run through to an optional Telegram post.',
    sources: ['packages/core/src/routines.ts', 'packages/core/src/routine-schedule.ts', 'packages/core/src/routine-notifications.ts', 'packages/core/src/index.ts', 'packages/core/test/routine-tools.test.ts', 'packages/core/test/runtime.test.ts', 'packages/server/src/config.ts', 'packages/server/src/routine-routes.ts', 'packages/web/src/lib/Routines.svelte', 'packages/web/src/lib/RoutineEditor.svelte', 'docs/server.md', 'packages/web/src/App.svelte', 'packages/server/src/main.ts', 'packages/server/src/system-diagnostics.ts', 'packages/core/src/model-failure.ts']
  },
  {
    slug: 'telegram', part: 'branches', title: 'Telegram chats and routine notifications', level: 'intermediate',
    summary: 'Follow a private question into a saved chat and a scheduled answer out to a channel, including what happens when delivery is uncertain.',
    sources: ['packages/server/src/telegram.ts', 'packages/core/src/direct-messages.ts', 'packages/core/src/routine-notifications.ts', 'packages/core/src/message-delivery.ts', 'packages/core/src/routines.ts', 'packages/core/src/index.ts', 'packages/server/src/config.ts', 'packages/server/src/main.ts', 'docs/server.md', 'packages/server/test/telegram.test.ts', 'packages/core/test/runtime.test.ts']
  },
  {
    slug: 'search-context-and-cost', part: 'branches', title: 'Search, context and cost', level: 'intermediate',
    summary: 'Finding an old chat, measuring the context window, and adding up what a session cost.',
    sources: ['packages/core/src/transcript-search.ts', 'packages/core/src/hosted-search.ts', 'packages/server/src/public-web.ts', 'packages/core/src/context-window.ts', 'packages/core/src/session-info.ts', 'packages/core/src/cache-rebilled.ts', 'packages/web/src/lib/ContextMeter.svelte', 'packages/web/src/lib/ContextUsage.svelte', 'packages/web/src/lib/SessionDetails.svelte']
  },

  // ---- VI · Ground ----------------------------------------------------
  {
    slug: 'three-ways-to-touch-a-project', part: 'ground', title: 'Three ways to touch a project', level: 'beginner',
    summary: 'Read-only on the host, a sealed Docker room, or a permanent bench on this machine or another.',
    sources: ['packages/server/src/workspace-locations.ts', 'packages/server/src/development-workspace.ts', 'packages/server/src/coding.ts', 'packages/server/src/coding-environment.ts', 'packages/server/src/coding-search.ts', 'packages/server/src/project-search.ts', 'packages/server/src/project-coding.ts', 'packages/server/src/project-shell.ts', 'packages/core/src/workspace.ts', 'packages/core/src/contracts.ts', 'packages/core/src/index.ts', 'packages/core/src/agent.ts', 'packages/server/src/config.ts', 'packages/server/src/main.ts', 'packages/server/src/app.ts', 'packages/web/src/lib/DeveloperWorkspace.svelte', 'packages/web/src/lib/RuntimePicker.svelte', 'packages/web/src/App.svelte', 'config.example.toml', 'docs/server.md', 'agents/chat.md']
  },
  {
    slug: 'the-docker-project', part: 'ground', title: 'The Docker project', level: 'intermediate',
    summary: 'Offline Bash and file calls in fresh containers, a persistent volume, and web lookups outside the container.',
    sources: ['packages/server/src/project-shell.ts', 'packages/server/src/project-tool-definitions.ts', 'packages/server/src/project-coding.ts', 'packages/server/src/project-files.mjs', 'packages/server/src/clone-stage.mjs', 'packages/server/src/workspace-locations.ts', 'packages/server/src/config.ts', 'packages/server/src/main.ts', 'packages/server/src/public-web.ts', 'packages/core/src/index.ts', 'packages/core/src/contracts.ts', 'packages/core/src/hosted-search.ts', 'packages/web/src/lib/DeveloperWorkspace.svelte', 'packages/web/src/lib/RuntimePicker.svelte', 'packages/web/src/lib/workspace-choice.ts', 'packages/server/src/development-workspace.ts', 'packages/server/test/project-shell.test.ts', 'packages/server/test/isolated-project.test.ts', 'agents/chat.md', 'docs/server.md', 'docs/deployment.md']
  },
  {
    slug: 'the-development-workspace', part: 'ground', title: 'The development workspace', level: 'beginner',
    summary: 'Work in a persistent folder here or over SSH, follow a local background build, and see where Docker fits.',
    sources: ['packages/server/src/development-workspace.ts', 'packages/server/src/development-runner.mjs', 'packages/server/src/workspace-locations.ts', 'packages/server/src/project-tool-definitions.ts', 'packages/server/src/project-coding.ts', 'packages/server/src/project-files.mjs', 'packages/server/src/project-shell.ts', 'packages/server/src/config.ts', 'packages/server/src/main.ts', 'packages/server/src/public-web.ts', 'config.example.toml', 'packages/server/src/app.ts', 'packages/core/src/index.ts', 'packages/core/src/contracts.ts', 'packages/core/src/hosted-search.ts', 'packages/web/src/App.svelte', 'packages/web/src/lib/RuntimePicker.svelte', 'packages/web/src/lib/DeveloperWorkspace.svelte', 'packages/web/src/lib/workspace-choice.ts', 'agents/chat.md', 'docs/server.md', 'docs/adr-development-workspace.md', 'docs/development-workspace-comparison.md', 'docs/deployment.md', 'packages/server/test/development-workspace.test.ts', 'packages/server/test/workspace-locations.test.ts', 'packages/server/test/development-runner.test.ts', 'packages/server/src/local-background-jobs.ts', 'packages/server/src/local-background-worker.mjs', 'packages/server/src/project-worker.ts', 'tests/recovery-worker.ts']
  },
  {
    slug: 'approvals-and-yolo', part: 'ground', title: 'Approvals and YOLO', level: 'intermediate',
    summary: 'Project edits, commands and file publication wait for durable approval unless a matching YOLO grant applies.',
    sources: ['packages/core/src/index.ts', 'packages/core/src/workspace-approval.ts', 'packages/core/src/contracts.ts', 'packages/core/src/view.ts', 'packages/server/src/app.ts', 'packages/server/src/workspace-locations.ts', 'packages/server/src/project-coding.ts', 'packages/server/src/development-workspace.ts', 'packages/server/src/development-runner.mjs', 'packages/server/src/project-shell.ts', 'packages/server/src/public-web.ts', 'packages/web/src/App.svelte', 'packages/web/src/lib/WorkspaceApproval.svelte', 'packages/web/src/lib/approval-text.ts', 'packages/web/src/lib/RuntimePicker.svelte', 'packages/web/src/lib/DeveloperWorkspace.svelte', 'agents/chat.md', 'tests/browser/workspace.spec.ts', 'packages/server/test/isolated-project.test.ts']
  },
  {
    slug: 'workers', part: 'ground', title: 'Workers', level: 'advanced',
    summary: 'Durable supervisors, parallel task slots, independent budgets, and cancellation.',
    sources: ['packages/core/src/workers.ts', 'packages/core/test/delegation.test.ts', 'packages/core/src/turn-budget.ts', 'packages/core/src/index.ts', 'packages/core/src/view.ts', 'packages/server/src/config.ts', 'packages/server/src/workspace-locations.ts', 'packages/server/src/development-workspace.ts', 'packages/server/src/project-tool-definitions.ts', 'packages/web/src/App.svelte', 'packages/web/src/lib/WorkspaceApproval.svelte', 'docs/adr-development-workspace.md', 'docs/deployment.md', 'packages/core/test/runtime.test.ts']
  },

  // ---- VII · Tending --------------------------------------------------
  {
    slug: 'configuration', part: 'tending', title: 'Configuration, annotated', level: 'beginner',
    summary: 'Every key in config.toml, what it switches on, and the one choice that moved to Settings.',
    sources: ['packages/server/test/extension-config.test.ts', 'packages/server/src/config.ts', 'packages/server/src/mcp-config.ts', 'config.example.toml', 'docs/server.md', 'packages/server/test/host.test.ts', 'packages/server/src/main.ts', 'packages/server/src/workspace-locations.ts', 'packages/web/src/lib/DeveloperWorkspace.svelte', 'agents/chat.md', 'packages/server/src/public-web.ts', 'packages/core/src/index.ts', 'packages/core/src/turn-budget.ts', 'packages/core/src/hosted-search.ts', 'packages/server/src/telegram.ts', 'packages/server/src/system-diagnostics.ts']
  },
  {
    slug: 'deployment', part: 'tending', title: 'Deploying Pipal', level: 'intermediate',
    summary: 'From pnpm dev on a laptop to systemd and Caddy on a server.',
    sources: ['docs/deployment.md', 'deploy/linux/pipal.service', 'deploy/linux/Caddyfile', 'deploy/linux/pipal.toml', 'packages/web/vite.config.ts', 'packages/server/src/main.ts', 'packages/server/src/start.mjs', 'package.json', 'packages/server/src/workspace-locations.ts', 'packages/server/src/development-workspace.ts', 'packages/web/src/lib/DeveloperWorkspace.svelte', 'packages/web/src/lib/Settings.svelte', 'packages/web/src/lib/workspace-choice.ts', 'packages/server/src/app.ts', 'packages/server/src/public-web.ts', 'packages/server/src/project-shell.ts', 'packages/core/src/hosted-search-capabilities.ts', 'packages/server/src/request-guards.ts', 'packages/server/src/telegram.ts', 'docs/server.md']
  },
  {
    slug: 'the-security-model', part: 'tending', title: 'The security model', level: 'advanced',
    summary: 'Each trust boundary, what it checks, and what it does not promise.',
    sources: ['docs/architecture.md', 'docs/server.md', 'packages/server/src/app.ts', 'packages/core/src/web-artifacts.ts', 'packages/server/src/auth.ts', 'packages/server/src/passkeys.ts', 'packages/server/src/project-shell.ts', 'packages/server/src/project-coding.ts', 'packages/server/src/project-files.mjs', 'packages/server/src/development-workspace.ts', 'packages/server/src/development-runner.mjs', 'packages/server/src/public-web.ts', 'packages/server/src/mcp.ts', 'packages/web/src/lib/DeveloperWorkspace.svelte', 'packages/web/index.html', 'packages/server/src/request-guards.ts', 'packages/server/src/telegram.ts', 'packages/server/src/local-background-jobs.ts']
  },
  {
    slug: 'when-things-go-wrong', part: 'tending', title: 'When things go wrong', level: 'intermediate',
    summary: 'Reading an error, surviving a crash, and restoring a backup.',
    sources: ['packages/core/src/errors.ts', 'packages/core/src/fault-log.ts', 'packages/core/src/view.ts', 'packages/core/src/index.ts', 'packages/core/src/turn-budget.ts', 'packages/server/src/app.ts', 'packages/server/src/workspace-locations.ts', 'packages/server/src/public-web.ts', 'packages/web/src/App.svelte', 'packages/web/src/lib/DeveloperWorkspace.svelte', 'packages/web/src/lib/api.ts', 'packages/web/src/lib/status-text.ts', 'packages/web/src/lib/workspace-choice.ts', 'docs/backup.md', 'docs/architecture.md', 'packages/server/src/request-guards.ts', 'packages/server/src/telegram.ts', 'packages/core/src/model-failure.ts', 'packages/core/src/contracts.ts', 'packages/core/test/runtime.test.ts', 'packages/server/src/local-background-worker.mjs', 'tests/recovery-worker.ts']
  },
  {
    slug: 'changing-pipal', part: 'tending', title: 'Changing Pipal', level: 'intermediate',
    summary: 'The checks to run, and a map of where to change what.',
    sources: ['package.json', 'vitest.config.ts', 'playwright.config.ts', 'tests/browser/patch-delivery.spec.ts', 'tests/mcp.test.ts', 'tests/recovery.test.ts', 'tests/', 'packages/core/test/', 'packages/server/test/', 'packages/server/src/workspace-locations.ts', 'packages/server/src/development-workspace.ts', 'packages/server/src/development-runner.mjs', 'packages/server/src/project-shell.ts', 'packages/server/src/public-web.ts', 'packages/web/src/lib/Settings.svelte', 'AGENTS.md', 'docs/architecture.md', 'packages/server/src/routine-routes.ts', 'packages/server/src/conversation-events.ts', 'packages/server/test/telegram.test.ts', 'packages/server/src/local-background-jobs.ts', 'packages/server/src/local-background-worker.mjs', 'packages/server/src/system-diagnostics.ts', 'packages/server/test/extension-config.test.ts']
  },

  // ---- Appendix -------------------------------------------------------
  {
    slug: 'http-api', part: 'appendix', title: 'The HTTP API at a glance', level: 'intermediate',
    summary: 'Every route under /api/v1, what it takes and what it returns.',
    sources: ['packages/server/src/app.ts', 'packages/server/src/passkeys.ts', 'packages/server/src/request.ts', 'packages/core/src/contracts.ts', 'packages/core/src/index.ts', 'packages/core/src/turn-budget.ts', 'packages/core/src/web-artifacts.ts', 'packages/core/src/view.ts', 'packages/server/src/workspace-locations.ts', 'docs/server.md', 'packages/server/src/request-guards.ts', 'packages/server/src/routine-routes.ts', 'packages/server/src/conversation-events.ts', 'packages/core/src/routines.ts', 'packages/core/src/routine-schedule.ts']
  },
  {
    slug: 'design-decisions', part: 'appendix', title: 'Decisions and trade-offs', level: 'advanced',
    summary: 'The choices that shaped Pipal, why each was made, and what each one costs.',
    sources: ['docs/architecture.md', 'docs/adr-runtime.md', 'docs/adr-development-workspace.md', 'packages/server/src/workspace-locations.ts', 'packages/server/src/development-workspace.ts', 'packages/server/src/public-web.ts', 'packages/core/src/index.ts', 'packages/core/src/hosted-search.ts', 'packages/web/src/lib/workspace-choice.ts', 'packages/server/src/request-guards.ts', 'packages/server/src/conversation-events.ts']
  }
];

/** The glossary is generated from chapter frontmatter and lives at this slug. */
export const glossarySlug = 'glossary';

/** Four ways through the book, offered on the cover. */
export const paths = [
  {
    id: 'new', title: 'I am new to all of this',
    blurb: 'The shortest route to a working mental model.',
    chapters: ['meet-pipal', 'the-cast', 'where-everything-lives', 'follow-one-message', 'durable-by-default', 'three-ways-to-touch-a-project', 'the-development-workspace']
  },
  {
    id: 'web', title: 'I build web apps',
    blurb: 'Hono, server-sent events and a Svelte 5 client, end to end.',
    chapters: ['the-cast', 'tour-of-the-repo', 'follow-one-message', 'the-hono-server', 'live-streams', 'the-svelte-workspace', 'extending-the-ui']
  },
  {
    id: 'agents', title: 'I want the agent internals',
    blurb: 'Durability, admission, tools, MCP, delegation, approvals and workers.',
    chapters: ['what-pi-gives-you', 'durable-by-default', 'what-pipal-adds', 'the-core-runtime', 'the-data-model', 'tools-and-extensions', 'mcp-tools', 'delegation', 'approvals-and-yolo', 'workers']
  },
  {
    id: 'ops', title: 'I am going to run it',
    blurb: 'Where things live, how to configure and deploy them, and what to do when they break.',
    chapters: ['where-everything-lives', 'configuration', 'deployment', 'the-security-model', 'when-things-go-wrong']
  }
] as const;

export const partById = (id: string) => parts.find(part => part.id === id);
export const chapterBySlug = (slug: string) => chapters.find(chapter => chapter.slug === slug);
/** 1-based chapter number. Appendix pages have none. */
export const chapterNumber = (slug: string) => {
  const numbered = chapters.filter(chapter => chapter.part !== 'appendix');
  const index = numbered.findIndex(chapter => chapter.slug === slug);
  return index < 0 ? undefined : index + 1;
};
