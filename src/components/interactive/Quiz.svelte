<script lang="ts">
  import type { QuizProps } from './types';
  import Frame from './shared/Frame.svelte';
  import Rich from './shared/Rich.svelte';
  import Button from './shared/Button.svelte';
  import Icon from './shared/Icon.svelte';

  let { id, title = 'Check yourself', questions }: QuizProps = $props();
  let choices = $state<Record<number, number | undefined>>({});
  const instance = $props.id();
</script>

{#snippet reading()}
  <ol>
    {#each questions as question}
      <li>
        <strong>{question.q}</strong>
        <ul>{#each question.options as option}<li>{option}</li>{/each}</ul>
        <details>
          <summary>Answer and explanation</summary>
          <p><strong>{question.options[question.answer]}</strong></p>
          <p><Rich text={question.why} /></p>
        </details>
      </li>
    {/each}
  </ol>
{/snippet}

<Frame {id} {title} {reading}>
  <ol class="questions">
    {#each questions as question, index}
      {@const chosen = choices[index]}
      <li class="question" aria-labelledby={`${instance}-question-${index}`}>
        <h3 id={`${instance}-question-${index}`}>{question.q}</h3>
        <div class="options" role="group" aria-labelledby={`${instance}-question-${index}`}>
          {#each question.options as option, optionIndex}
            {@const result = chosen === undefined ? undefined : optionIndex === question.answer ? 'correct' : optionIndex === chosen ? 'wrong' : undefined}
            <Button aria-pressed={chosen === undefined ? undefined : chosen === optionIndex} data-result={result}
              aria-disabled={chosen === undefined ? undefined : true}
              onclick={() => { if (choices[index] === undefined) choices[index] = optionIndex; }}>
              <span class="option-text">{option}</span>
              {#if result === 'correct'}<small><Icon name="yes" /> Correct</small>
              {:else if result === 'wrong'}<small class="incorrect"><Icon name="no" /> Incorrect</small>{/if}
            </Button>
          {/each}
        </div>
        <div aria-live="polite" aria-atomic="true">
          {#if chosen !== undefined}
            <p><strong>{chosen === question.answer ? 'Correct.' : `Correct answer: ${question.options[question.answer]}.`}</strong> <Rich text={question.why} /></p>
          {/if}
        </div>
        {#if chosen !== undefined}
          <Button variant="quiet" onclick={(event) => {
            event.currentTarget.closest('li')?.querySelector('button')?.focus();
            choices[index] = undefined;
          }}>Try again</Button>
        {/if}
      </li>
    {/each}
  </ol>
</Frame>

<style>
  .questions { display: grid; gap: var(--space-4); padding: 0; margin: 0; list-style: none; }
  .question { padding: var(--space-4); border: 1px solid var(--rule); border-radius: var(--radius-m); background: var(--paper); }
  h3 { margin: 0 0 var(--space-3); font: 600 var(--text-h4)/1.4 var(--font-body); }
  .options { display: grid; gap: var(--space-2); }
  .options :global(button) { justify-content: space-between; padding: var(--space-2) var(--space-3); }
  .options :global(button[aria-disabled='true']) { cursor: default; }
  .options :global([data-result='wrong']) { border-color: var(--danger); box-shadow: inset 0 -2px var(--danger); background: var(--paper-raised); }
  .options :global([data-result='correct']) { border-color: var(--accent); background: var(--accent-soft); }
  .option-text { min-inline-size: 0; }
  small { display: inline-flex; flex: none; white-space: nowrap; align-items: center; gap: var(--space-1); font-size: var(--text-micro); color: var(--accent); }
  small.incorrect { color: var(--danger); }
  p, details { margin-block: var(--space-2); }
  summary { cursor: pointer; font-family: var(--font-ui); }
  @container (width < 32rem) { .question { padding: var(--space-3); } }
  @media print { details::details-content { content-visibility: visible; } }
</style>
