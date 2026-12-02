<script lang="ts">
  import type { AnatomyPart, AnatomyProps } from './types';
  import Frame from './shared/Frame.svelte';
  import Rich from './shared/Rich.svelte';
  import Pager from './shared/Pager.svelte';
  import { stepKey } from './shared/keys';

  let { id, title, parts, lang, source, citation }: AnatomyProps & { citation?: string } = $props();
  const instance = $props.id();
  let current = $state(0);
  function hotspot(part: AnatomyPart): part is Required<AnatomyPart> {
    return part.id !== undefined && part.label !== undefined && part.body !== undefined;
  }
  const annotations = $derived(parts.filter(hotspot));
  const active = $derived(annotations[current]);

  function select(index: number) { current = index; }

  function navigate(event: KeyboardEvent) {
    if (event.target instanceof HTMLPreElement) return;
    stepKey(event, current, annotations.length, select);
  }
</script>

{#snippet reading()}
  <figure>
    <pre><code data-language={lang}>{parts.map(part => part.text).join('')}</code></pre>
    {#if source && citation}<figcaption><a href={citation}>{source.file}</a></figcaption>{/if}
  </figure>
  <ol>
    {#each annotations as annotation (annotation.id)}
      <li><strong>{annotation.label}</strong><p><Rich text={annotation.body} /></p></li>
    {/each}
  </ol>
{/snippet}

<Frame {id} {title} {reading} onkeydown={navigate}>
  <div class="figure-split">
    <figure>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex (Give keyboard readers access to horizontal scrolling.) -->
      <pre tabindex="0" aria-label="Annotated text"><code data-language={lang}>{#each parts as part}{#if hotspot(part)}{@const index = annotations.indexOf(part)}{#each part.text.split('\n') as line, lineIndex}{#if lineIndex > 0}{'\n'}{/if}{#if line || lineIndex === 0}<button type="button" class="hotspot" data-number={lineIndex === 0 ? index + 1 : undefined}
        aria-current={index === current ? 'step' : undefined} aria-controls={`${instance}-detail`}
        aria-label={`Annotation ${index + 1}: ${part.label}`} tabindex={lineIndex === 0 ? 0 : -1}
        onclick={() => select(index)}>{line}</button>{/if}{/each}{:else}{part.text}{/if}{/each}</code></pre>
      {#if source && citation}<figcaption><a href={citation}>{source.file}</a></figcaption>{/if}
    </figure>
    {#if active}
      <div>
        <div class="figure-detail" id={`${instance}-detail`} aria-live="polite" aria-atomic="true">
          <h3><span class="n">{current + 1}</span> {active.label}</h3>
          <p><Rich text={active.body} /></p>
        </div>
        <Pager {current} count={annotations.length} {select} />
      </div>
    {/if}
  </div>
</Frame>

<style>
  figure { min-inline-size: 0; margin: 0; }
  pre {
    min-inline-size: 0;
    max-inline-size: 100%;
    margin: 0;
    overflow: auto;
    white-space: pre;
    padding: var(--space-3);
    border-radius: var(--radius-m);
    background: var(--paper-sunk);
    font-size: var(--text-ui);
    line-height: 1.85;
  }
  figure > figcaption { margin-block-start: var(--space-2); padding: 0; border: 0; color: var(--ink-soft); font: 500 var(--text-micro)/1.4 var(--font-mono); }
  .hotspot {
    padding: 0;
    border-radius: var(--radius-s);
    color: var(--ink);
    font: inherit;
    white-space: inherit;
    text-align: start;
    text-decoration-color: color-mix(in oklab, var(--accent) 65%, var(--paper-sunk));
    text-underline-offset: .22em;
  }
  .hotspot[aria-current] { text-decoration-line: underline; }
  .hotspot:focus-visible { outline-offset: 0; }
  @media (hover: hover) {
    .hotspot:hover { text-decoration-line: underline; }
  }
  .hotspot[data-number]::after, .n {
    display: inline-grid;
    place-items: center;
    min-inline-size: var(--space-4);
    min-block-size: var(--space-4);
    border-radius: var(--radius-pill);
    background: var(--paper-raised);
    color: var(--accent);
    font: 700 var(--text-micro)/1 var(--font-ui);
  }
  .hotspot[data-number]::after {
    content: attr(data-number);
    margin-inline: var(--space-1);
    vertical-align: text-top;
  }
  .hotspot[aria-current][data-number]::after { background: var(--accent); color: var(--accent-ink); }
  .n { padding: var(--space-1); background: var(--accent-soft); }
  ol { padding-inline-start: var(--space-5); }
  li p { margin-block: var(--space-1) var(--space-3); }
  @media (pointer: coarse) {
    pre { line-height: 40px; }
    .hotspot { min-block-size: 40px; min-inline-size: 40px; }
  }
  @media print {
    pre { white-space: pre-wrap; overflow-wrap: anywhere; }
  }
</style>
