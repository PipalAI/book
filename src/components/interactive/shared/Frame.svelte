<script lang="ts">
  import type { Snippet } from 'svelte';

  let { id, title, reading, children, onkeydown }: {
    id?: string;
    title: string;
    reading: Snippet;
    children: Snippet;
    onkeydown?: (event: KeyboardEvent) => void;
  } = $props();
  const instance = $props.id();
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions (Delegate keys from focused figure controls.) -->
<section {id} aria-labelledby={`${instance}-title`} data-keys={onkeydown ? 'arrows' : undefined} {onkeydown}>
  <header id={`${instance}-title`}>{title}</header>
  <div class="reading">{@render reading()}</div>
  <div class="interactive" data-pagefind-ignore>{@render children()}</div>
</section>

<style>
  section {
    container-type: inline-size;
    min-inline-size: 0;
    margin-block: var(--space-4);
    border: 1px solid var(--rule);
    border-radius: var(--radius-l);
    color: var(--ink);
    background: var(--paper-raised);
    box-shadow: var(--shadow-card);
    font: normal var(--text-small)/1.55 var(--font-body);
    overflow-wrap: anywhere;
  }
  header {
    padding: var(--space-3) var(--space-5);
    border-block-end: 1px solid var(--rule);
    color: var(--ink-soft);
    font: 650 var(--text-micro)/1.4 var(--font-ui);
    letter-spacing: var(--tracking-eyebrow);
    text-transform: uppercase;
  }
  .reading, .interactive { padding: var(--space-5); }
  .interactive { display: none; }
  /* Select the presentation before first paint, including while the island waits to hydrate. */
  @media screen and (scripting: enabled) {
    .reading { display: none; }
    .interactive { display: block; }
  }
  @media print {
    section { box-shadow: none; }
    .reading { display: block; }
    .interactive { display: none; }
  }
  @container (width < 32rem) {
    header, .reading, .interactive { padding: var(--space-3); }
  }
  section :global(:focus-visible) {
    outline: 2px solid var(--focus);
    outline-offset: 2px;
  }
  /* Interactive lists define their own rhythm inside a chapter’s prose. */
  section .interactive :global(li + li) { margin-block-start: 0; }
  section :global(a) { color: var(--link); }
  section :global(code), section :global(pre) { font-family: var(--font-mono); }
  section :global(.figure-split) { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }
  @container (width >= 48rem) {
    section :global(.figure-split) {
      grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
      align-items: start;
    }
  }
  section :global(.figure-detail) {
    min-inline-size: 0;
    padding: var(--space-4);
    border: 1px solid var(--rule);
    border-radius: var(--radius-m);
    background: var(--paper);
  }
  section :global(.figure-detail h3) {
    margin: 0;
    color: var(--ink);
    font: 600 var(--text-h4)/1.3 var(--font-ui);
  }
  section :global(.figure-detail p) { margin: var(--space-2) 0 0; }
</style>
