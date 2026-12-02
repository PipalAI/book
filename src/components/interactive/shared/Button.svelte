<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';

  let { children, variant = 'standard', ...attributes }: HTMLButtonAttributes & {
    children: Snippet;
    variant?: 'standard' | 'primary' | 'chip' | 'quiet';
  } = $props();
</script>

<button type="button" data-variant={variant} {...attributes}>{@render children()}</button>

<style>
  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    min-block-size: 40px;
    min-inline-size: 40px;
    padding: var(--space-1) var(--space-3);
    border: 1px solid var(--rule-strong);
    border-radius: var(--radius-s);
    background: var(--paper-raised);
    color: var(--ink);
    font: 550 var(--text-ui)/1.3 var(--font-ui);
    text-align: start;
    overflow-wrap: anywhere;
    cursor: pointer;
  }
  button:hover:enabled:not([aria-disabled='true']) { border-color: var(--accent); }
  button:disabled, button[aria-disabled='true'] { color: var(--ink-faint); cursor: default; }
  [data-variant='primary'] {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--accent-ink);
  }
  [data-variant='chip'] { border-radius: var(--radius-pill); }
  [data-variant='quiet'] { background: transparent; border-color: transparent; }
  [aria-selected='true'], [aria-pressed='true'] {
    background: var(--accent-soft);
    border-color: var(--accent);
    box-shadow: inset 0 -2px var(--accent);
  }
</style>
