<script lang="ts">
  import type { Step, WalkthroughProps } from './types';
  import Frame from './shared/Frame.svelte';
  import Rich from './shared/Rich.svelte';
  import Tabs from './shared/Tabs.svelte';
  import Pager from './shared/Pager.svelte';
  import { stepKey } from './shared/keys';

  let { id, title, lanes, steps = [], scenarios, sources = {} }: WalkthroughProps & {
    sources?: Record<string, string>;
  } = $props();
  const instance = $props.id();
  let scenario = $state(0);
  let current = $state(0);
  let diagram: HTMLOListElement | undefined = $state();
  const sequence = $derived(scenarios?.[scenario]?.steps ?? steps);
  const active = $derived(sequence[current]);
  const names = $derived(new Map(lanes.map((lane, index) => [lane.id, { ...lane, column: index + 1 }])));

  function select(index: number) { current = index; }
  function switchScenario(index: number) { scenario = index; current = 0; }

  $effect(() => {
    const row = diagram?.children[current] as HTMLElement | undefined;
    if (!diagram || !row) return;
    const gutter = diagram.firstElementChild instanceof HTMLElement ? diagram.firstElementChild.offsetTop : 0;
    const top = row.offsetTop - gutter;
    if (top < diagram.scrollTop) diagram.scrollTop = top;
    const bottom = row.offsetTop + row.offsetHeight + gutter;
    if (bottom > diagram.scrollTop + diagram.clientHeight) diagram.scrollTop = bottom - diagram.clientHeight;
  });
</script>

{#snippet detail(step: Step)}
  <h3><Rich text={step.title} /></h3>
  <p><Rich text={step.body} /></p>
  {#if step.code}
    {@const { text, file, lang } = step.code}
    {@const url = file ? sources[file] : undefined}
    <figure class="excerpt">
      <pre><code data-language={lang}>{text}</code></pre>
      {#if file}
        <figcaption>
          {#if url}<a href={url}>{file}</a>
          {:else}{file}{/if}
        </figcaption>
      {/if}
    </figure>
  {/if}
  {#if step.note}<p class="note">{step.note}</p>{/if}
{/snippet}

{#snippet list(items: Step[])}
  <ol class="sequence-reading">
    {#each items as step}
      <li>
        <p class="route">{names.get(step.from)?.label ?? step.from} → {names.get(step.to)?.label ?? step.to} · {step.label}</p>
        {@render detail(step)}
      </li>
    {/each}
  </ol>
{/snippet}

{#snippet reading()}
  <ul class="lanes reading-lanes" style:--lanes={Math.max(1, lanes.length)} aria-label="Lanes">
    {#each lanes as lane (lane.id)}
      <li class="lane" data-layer={lane.layer} title={[lane.label, lane.sub].filter(Boolean).join(' · ')}>
        <strong>{lane.label}</strong>
        {#if lane.sub}<small>{lane.sub}</small>{/if}
      </li>
    {/each}
  </ul>
  {#if scenarios?.length}
    {#each scenarios as story (story.id)}
      <h3>{story.label}</h3>
      {@render list(story.steps)}
    {/each}
  {:else}
    {@render list(steps)}
  {/if}
{/snippet}

<Frame {id} {title} {reading} onkeydown={event => stepKey(event, current, sequence.length, select)}>
  {#if scenarios?.length}
    <Tabs tabs={scenarios} selected={scenario} base={instance} label="Scenarios" select={switchScenario} />
  {/if}
  <div role={scenarios?.length ? 'tabpanel' : undefined} id={`${instance}-panel`}
    aria-labelledby={scenarios?.length ? `${instance}-tab-${scenario}` : undefined}>
    <div class="figure-split">
      <div class="plate" style:--lanes={Math.max(1, lanes.length)}>
        <div class="lanes">
          {#each lanes as lane (lane.id)}
            <div class="lane" data-layer={lane.layer} title={[lane.label, lane.sub].filter(Boolean).join(' · ')}>
              <strong>{lane.label}</strong>
              {#if lane.sub}<small>{lane.sub}</small>{/if}
            </div>
          {/each}
        </div>
        <ol class="diagram" aria-label="Sequence diagram" bind:this={diagram}>
          {#each sequence as step, index}
            {@const from = names.get(step.from)?.column ?? 1}
            {@const to = names.get(step.to)?.column ?? 1}
            {@const start = Math.min(from, to)}
            {@const end = Math.max(from, to) + 1}
            <li>
              <button type="button" data-kind={from === to ? 'self' : step.kind ?? 'call'}
                class:last-lane={from === lanes.length}
                style:--hop-columns={`${start} / ${end}`}
                class:past={index < current} class:future={index > current}
                aria-current={index === current ? 'step' : undefined}
                aria-label={`Step ${index + 1}: ${names.get(step.from)?.label ?? step.from} to ${names.get(step.to)?.label ?? step.to}, ${step.label}`}
                onclick={() => select(index)}>
                <span class="hop-label" title={step.label}>{step.label}</span>
                <span class="track"
                  style:--inset={`${50 / (Math.abs(from - to) + 1)}%`} class:reverse={from > to} aria-hidden="true"><span class="shaft"></span></span>
              </button>
            </li>
          {/each}
        </ol>
      </div>
      <div>
        <div class="figure-detail" aria-live="polite" aria-atomic="true">
          {#if active}
            <p class="route">{names.get(active.from)?.label ?? active.from} → {names.get(active.to)?.label ?? active.to}</p>
            {@render detail(active)}
          {/if}
        </div>
        <Pager {current} count={sequence.length} {select} />
      </div>
    </div>
  </div>
</Frame>

<style>
  .plate { min-inline-size: 0; font-family: var(--font-ui); }
  .lanes { display: grid; grid-template-columns: repeat(var(--lanes), minmax(0, 1fr)); gap: var(--space-1); }
  .lane {
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-block-size: 40px;
    min-inline-size: 0;
    padding: var(--space-1);
    border: 1px solid var(--layer-line);
    border-radius: var(--radius-pill);
    color: var(--layer);
    background: var(--layer-fill);
    font-size: var(--text-micro);
    line-height: 1.25;
    text-align: center;
  }
  .lane :is(strong, small) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  small { font-size: inherit; font-family: var(--font-mono); color: var(--ink-soft); }
  .diagram {
    position: relative;
    --hop-height: 40px;
    margin: 0;
    padding: var(--space-1) 0;
    list-style: none;
    scrollbar-width: thin;
  }
  .diagram button {
    position: relative;
    display: grid;
    grid-template-columns: repeat(var(--lanes), minmax(0, 1fr));
    justify-items: stretch;
    inline-size: 100%;
    min-block-size: var(--hop-height);
    padding: var(--space-1) 0;
    border: 0;
    background: repeating-linear-gradient(90deg, transparent 0 calc(50% - 1px), var(--rule) 50% calc(50% + 1px), transparent calc(50% + 1px) 100%) 0 0 / calc(100% / var(--lanes)) 100%;
    color: var(--ink-soft);
    cursor: pointer;
    font: 500 var(--text-micro)/1.25 var(--font-mono);
  }
  .diagram button:focus-visible { outline-offset: -2px; }
  .diagram button:hover, .diagram button[aria-current] { background-color: var(--accent-soft); }
  .diagram button[aria-current] { color: var(--accent); font-weight: 750; }
  .diagram button.past { color: var(--ink-soft); }
  .diagram button.future { color: var(--ink-faint); }
  .hop-label, .track { grid-column: var(--hop-columns); }
  .hop-label {
    grid-row: 1;
    justify-self: center;
    max-inline-size: 100%;
    padding-inline: var(--space-1);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    background: var(--paper-raised);
  }
  [aria-current] .hop-label { background: var(--accent-soft); }
  .track { grid-row: 2; position: relative; display: block; block-size: var(--space-3); }
  .shaft {
    position: absolute;
    inset-inline: 0;
    inset-block-start: 50%;
    block-size: 0;
    border-block-start: 1px solid currentColor;
  }
  /* Each end meets the midpoint of its lane, regardless of the span. */
  .track { margin-inline: var(--inset); }
  [aria-current] .shaft { border-block-start-width: 2px; }
  .future .shaft { opacity: .52; }
  [data-kind='reply'] .shaft { border-block-start-style: dashed; }
  .shaft::after {
    content: '';
    position: absolute;
    inset-inline-end: 0;
    inset-block-start: 0;
    inline-size: var(--space-2);
    block-size: var(--space-2);
    border-block-start: 1px solid currentColor;
    border-inline-end: 1px solid currentColor;
    transform: translateY(-55%) rotate(45deg);
  }
  .reverse .shaft::after { inset-inline: 0 auto; transform: translateY(-55%) rotate(-135deg); }
  [data-kind='event'] .shaft::after { background: currentColor; scale: .72; }
  [data-kind='store'] .shaft::after {
    border: 2px double currentColor;
    border-radius: 50%;
    background: var(--paper-raised);
    transform: translateY(-55%);
  }
  [data-kind='self'] .hop-label { position: relative; inset-inline-start: 22%; }
  [data-kind='self'] .track { margin-inline: 50% 0; }
  [data-kind='self'].last-lane .hop-label { inset-inline-start: -22%; }
  [data-kind='self'].last-lane .track { margin-inline: 0 50%; transform: scaleX(-1); }
  [data-kind='self'] .shaft {
    inset: 0 12% 0 0;
    block-size: auto;
    border: 1px solid currentColor;
    border-inline-start: 0;
    border-radius: 0 var(--radius-s) var(--radius-s) 0;
  }
  [data-kind='self'] .shaft::after {
    inset: auto auto 0 0;
    transform: translateY(54%) rotate(-135deg);
  }
  .excerpt { margin: var(--space-3) 0 0; }
  pre {
    overflow: auto;
    margin: 0;
    padding: var(--space-3);
    border-radius: var(--radius-s);
    background: var(--paper-sunk);
    font-size: var(--text-code);
  }
  .excerpt > figcaption, .note, .route {
    color: var(--ink-soft);
    font: 500 var(--text-micro)/1.45 var(--font-ui);
  }
  .excerpt > figcaption { margin-block-start: var(--space-1); padding: 0; border: 0; }
  .figure-detail .route { margin: 0 0 var(--space-2); color: var(--accent); }
  .reading-lanes { list-style: none; margin: 0 0 var(--space-4); padding: 0; font-family: var(--font-ui); }
  .sequence-reading { padding-inline-start: var(--space-5); margin: 0; }
  .sequence-reading li { margin-block-end: var(--space-4); break-inside: avoid; }
  .sequence-reading h3, .sequence-reading p { margin: var(--space-2) 0; }
  @media print {
    pre { white-space: pre-wrap; overflow-wrap: anywhere; }
  }
  @container (width < 32rem) {
    .diagram {
      max-block-size: calc(3 * var(--hop-height) + 2 * var(--space-1));
      overflow: auto;
    }
    .reading-lanes { grid-template-columns: repeat(auto-fit, minmax(5rem, 1fr)); }
    .lane { border-radius: var(--radius-m); }
    .figure-split { gap: var(--space-3); }
  }
</style>
