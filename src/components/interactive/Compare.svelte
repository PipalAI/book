<script lang="ts">
  import type { Cell, CompareProps } from './types';
  import Frame from './shared/Frame.svelte';
  import Rich from './shared/Rich.svelte';
  import Button from './shared/Button.svelte';
  import Icon from './shared/Icon.svelte';

  let { id, title, columns, rows, filters = [] }: CompareProps = $props();
  let filter = $state<string>();
  let picked = $state<string[]>();
  const phoneColumns = $derived(picked ?? columns.slice(0, 1).map(column => column.id));
  const textColumns = $derived(picked ?? columns.slice(0, 2).map(column => column.id));

  function toggle(column: string, selection: string[]) {
    if (!selection.includes(column)) picked = [...selection.slice(-1), column];
    else if (selection.length > 1) picked = selection.filter(item => item !== column);
  }

  function groupRows() {
    const groups: { label?: string; rows: CompareProps['rows'] }[] = [{ rows: [] }];
    for (const row of rows) {
      if (row.group) groups.push({ label: row.group, rows: [] });
      groups.at(-1)?.rows.push(row);
    }
    return groups.filter(group => group.rows.length);
  }
  const groups = $derived(groupRows());
  const matches = (tags: string[] | undefined) => filter === undefined || tags?.includes(filter);
  const tones = { yes: 'Yes', no: 'No', partial: 'Partial', warn: 'Caution' };
</script>

{#snippet cell(value: Cell | undefined)}
  {#if typeof value === 'object'}
    <span class="tone" data-tone={value.tone} role="img" aria-label={tones[value.tone]}><Icon name={value.tone} /></span>
    <Rich text={value.text} />
  {:else if value !== undefined}
    <Rich text={value} />
  {/if}
{/snippet}

{#snippet grid(interactive: boolean)}
  {@const canPick = interactive && columns.length > 1}
  <div class="table-shell" class:pickable={canPick} class:many-columns={columns.length > 2}>
    <table aria-label={title}>
      <thead>
        <tr>
          <th scope="col">Feature</th>
          {#each columns as column (column.id)}
            <th scope="col" data-layer={column.layer ?? ''} class:phone-hidden={canPick && !phoneColumns.includes(column.id)} class:text-hidden={canPick && !textColumns.includes(column.id)}>
              <span>{column.label}</span>
              {#if column.sub}<small>{column.sub}</small>{/if}
            </th>
          {/each}
        </tr>
      </thead>
      {#each groups as group}
        {@const matching = interactive && filter ? group.rows.filter(row => matches(row.tags)) : group.rows}
        {#if matching.length}
          <tbody>
            {#if group.label}
              <tr class="group">
                <th scope="rowgroup" colspan={columns.length + 1} class="full-group">{group.label}</th>
                {#if canPick}
                  <th scope="rowgroup" colspan={phoneColumns.length + 1} class="phone-group">{group.label}</th>
                  {#if columns.length > 2}<th scope="rowgroup" colspan={textColumns.length + 1} class="text-group">{group.label}</th>{/if}
                {/if}
              </tr>
            {/if}
            {#each matching as row}
              <tr>
                <th scope="row">{row.label}</th>
                {#each columns as column (column.id)}
                  <td class:phone-hidden={canPick && !phoneColumns.includes(column.id)} class:text-hidden={canPick && !textColumns.includes(column.id)}>{@render cell(row.cells[column.id])}</td>
                {/each}
              </tr>
            {/each}
          </tbody>
        {/if}
      {/each}
    </table>
  </div>
{/snippet}

{#snippet reading()}{@render grid(false)}{/snippet}

{#snippet picker(selection: string[], size: 'phone' | 'text')}
  <div class="column-choices" data-size={size} role="group" aria-label="Columns">
    <p>Choose up to two columns</p>
    <div class="choices">
      {#each columns as column (column.id)}
        <Button variant="chip" aria-pressed={selection.includes(column.id)}
          onclick={() => toggle(column.id, selection)}>{column.label}</Button>
      {/each}
    </div>
  </div>
{/snippet}

<Frame {id} {title} {reading}>
  {#if filters.length}
    <div class="choices" role="group" aria-label="Filter rows">
      <Button variant="chip" aria-pressed={!filter} onclick={() => filter = undefined}>All rows</Button>
      {#each filters as item (item.id)}
        <Button variant="chip" aria-pressed={filter === item.id}
          onclick={() => filter = filter === item.id ? undefined : item.id}>{item.label}</Button>
      {/each}
    </div>
  {/if}
  {#if columns.length > 1}{@render picker(phoneColumns, 'phone')}{/if}
  {#if columns.length > 2}{@render picker(textColumns, 'text')}{/if}
  {#if filter && !rows.some(row => matches(row.tags))}
    <p role="status">No rows match this filter.</p>
  {:else}
    {@render grid(true)}
  {/if}
</Frame>

<style>
  .table-shell { overflow: auto; min-inline-size: 0; border: 1px solid var(--rule); border-radius: var(--radius-m); }
  .table-shell table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    table-layout: fixed;
    font: inherit;
  }
  .table-shell :is(th, td) {
    border-block: 0 solid var(--rule);
    border-block-end-width: 1px;
    border-inline-end: 1px solid var(--rule);
    padding: var(--space-3);
    text-align: start;
    vertical-align: top;
  }
  th:last-child, td:last-child { border-inline-end: 0; }
  tbody:last-child tr:last-child > * { border-block-end: 0; }
  th { font: 650 var(--text-ui)/1.35 var(--font-ui); }
  thead th { background: var(--layer-fill, var(--paper-sunk)); color: var(--layer, var(--ink)); vertical-align: middle; }
  thead th small { display: block; margin-block-start: var(--space-1); color: var(--ink-soft); font: 500 var(--text-micro)/1.35 var(--font-mono); }
  tr:not(.group) th:first-child {
    position: sticky;
    inset-inline-start: 0;
    width: 26%;
    background: var(--paper-sunk);
    color: var(--ink);
  }
  .group th {
    background: var(--paper);
    color: var(--ink-soft);
    font-size: var(--text-micro);
    text-transform: uppercase;
    letter-spacing: var(--tracking-eyebrow);
  }
  .tone { display: inline-flex; vertical-align: text-bottom; margin-inline-end: var(--space-1); color: var(--accent); }
  [data-tone='no'] { color: var(--danger); }
  [data-tone='partial'] { color: var(--note-plain); }
  [data-tone='warn'] { color: var(--note-gotcha); }
  .choices { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-block-end: var(--space-3); }
  .column-choices, .phone-group, .text-group { display: none; }
  .column-choices p { margin: 0 0 var(--space-2); font: 500 var(--text-ui)/1.35 var(--font-ui); }
  @container (30rem <= width < 44rem) {
    .column-choices[data-size='text'] { display: block; }
    .pickable.many-columns .text-group { display: table-cell; }
    .pickable.many-columns :is(.text-hidden, .full-group) { display: none; }
  }
  @container (width < 30rem) {
    .column-choices[data-size='phone'] { display: block; }
    .pickable .phone-group { display: table-cell; }
    .pickable :is(.phone-hidden, .full-group) { display: none; }
    tr:not(.group) th:first-child { width: 32%; }
  }
  @container (width < 32rem) {
    .table-shell :is(th, td) { padding: var(--space-2); }
  }
</style>
