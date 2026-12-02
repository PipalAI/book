import { expect, test } from '@playwright/test';
import { origin, serveDist } from '../scripts/lib/dist-routes.mjs';

const base = (process.env.BOOK_BASE ?? '/').replace(/\/$/, '');
const lab = slug => origin + base + '/lab/' + slug + '/';

const samples = [
  { slug: 'walkthrough', id: 'send', text: ['Pipal recognize a retry', 'await runtime.submit', 'admission queue', 'run deadline', 'clears the sent draft', 'reuses the original receipt'] },
  { slug: 'explorer', id: 'places', text: ['The host runs the server', 'Core applies admission rules', 'An exclusive transaction', 'public credentials and the relying-party hostname'] },
  { slug: 'filetree', id: 'storage', text: ['Pi Durable stores chat entries', 'The file stays on disk', 'Uploaded bytes', 'Written after the original', 'Present during recovery enrollment', 'Stores the enabled locations and the default for new chats', 'Project folders for This machine'] },
  { slug: 'anatomy', id: 'docker-args', text: ['--network=none', 'The named workspace volume persists', 'The optional Git clone fetch stage gets a bridge network', 'Keep the process from gaining privileges', 'Mount the project volume at the workspace path'] },
  { slug: 'compare', id: 'project-access', text: ['A project folder under the Pipal data directory or in the SSH account', 'Read and search only', 'Bash and file calls run offline', 'uses a networked stage', 'provider-hosted search and Tavily lookups run outside the container'] },
  { slug: 'quiz', id: 'message-quiz', text: ['The host keeps running it', 'Pi Durable continues the run on the host.', 'Matching input returns the original submission ID.', 'without replaying earlier deltas'] },
  { slug: 'streamplayer', id: 'reconnect', text: ['Connection interrupted', 'Reconnecting…', 'Pi Durable stores the conversation in durable.sqlite.', 'resync'] },
];

const screen = (page, id) => page.locator(`#${id} [data-pagefind-ignore]`);
const ready = element => expect(element.locator('xpath=ancestor::astro-island')).not.toHaveAttribute('ssr');
const heading = (root, name) => root.getByRole('heading', { name, exact: true });
const mobileContent = {
  walkthrough: 'The browser sends your text',
  explorer: 'Hono serves the API and opens a watch',
  filetree: 'Default storage directory',
  anatomy: 'Remove the container on exit',
  compare: 'A host directory at',
  quiz: 'You close the tab halfway through a reply.',
  streamplayer: 'Where does Pipal store a conversation?',
};

test.beforeEach(async ({ context }) => serveDist(context));

for (const { slug, id, text } of samples) {
  test(`${slug} reads without JavaScript and in print`, async ({ browser, page }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    try {
      await serveDist(context);
      const staticPage = await context.newPage();
      await staticPage.goto(lab(slug));
      const sections = staticPage.locator('astro-island > section .reading');
      await expect(sections).toHaveCount(2);
      for (const excerpt of text) await expect(sections.filter({ hasText: excerpt }).first()).toBeVisible();
      if (slug === 'quiz') {
        const details = staticPage.locator('#message-quiz details').first();
        await expect(details).not.toHaveAttribute('open');
        await details.locator('summary').click();
        await expect(details.getByText('Closing the tab ends its watch.', { exact: false })).toBeVisible();
      }
    } finally {
      await context.close();
    }
    await page.goto(lab(slug));
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator(`#${id} .reading`)).toBeVisible();
    await expect(screen(page, id)).toBeHidden();
    if (slug === 'quiz') {
      await expect(page.locator('#message-quiz details').first().getByText('Closing the tab ends its watch.', { exact: false })).toBeVisible();
    }
  });

  test(`${slug} fits a 360 px phone`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 844 });
    await page.goto(lab(slug));
    const figure = screen(page, id);
    await ready(figure);
    await expect(figure.getByText(mobileContent[slug], { exact: false }).first()).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  });
}

test('Walkthrough keeps the active hop and explanation visible on desktop and phone', async ({ page }) => {
  await page.goto(lab('walkthrough'));
  const figure = screen(page, 'send');
  await ready(figure);
  const next = figure.getByRole('button', { name: 'Next', exact: true });
  await next.click();
  await expect(heading(figure, 'Hono hands the message to Core')).toBeInViewport({ ratio: 1 });
  await expect(figure.getByRole('link', { name: 'packages/server/src/app.ts', exact: true })).toHaveAttribute('href', /\/packages\/server\/src\/app\.ts$/);
  await page.keyboard.press('ArrowRight');
  await expect(heading(figure, 'Core takes its turn in the admission queue')).toBeVisible();
  await page.keyboard.press('End');
  await expect(figure.locator('[aria-current=step]')).toBeInViewport({ ratio: 1 });
  await expect(heading(figure, 'The browser clears the sent draft')).toBeInViewport({ ratio: 1 });
  await expect(next).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(heading(figure, 'Core returns the receipt')).toBeVisible();
  await figure.getByRole('button', { name: /Step 5:/ }).click();
  await expect(heading(figure, 'Pi places the input and task')).toBeVisible();
  await page.keyboard.press('Home');
  await expect(heading(figure, 'The browser sends your text')).toBeVisible();
  await page.getByRole('link', { name: /Figure lab/ }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(heading(figure, 'The browser sends your text')).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await next.focus();
  await page.keyboard.press('End');
  await expect(figure.locator('[aria-current=step]')).toBeInViewport({ ratio: 1 });
  await expect(heading(figure, 'The browser clears the sent draft')).toBeInViewport({ ratio: 1 });
  await figure.getByRole('button', { name: /Step 3:/ }).click();
  await expect(heading(figure, 'Core takes its turn in the admission queue')).toBeInViewport({ ratio: 1 });
  await expect(figure.locator('[aria-current=step]')).toBeInViewport({ ratio: 1 });
  await expect(figure.locator('.figure-detail')).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

  const second = screen(page, 'retry');
  await second.scrollIntoViewIfNeeded();
  await ready(second);
  await second.getByRole('tab', { name: 'First send' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(second.getByRole('tab', { name: 'Retry after a lost response' })).toBeFocused();
  await expect(heading(second, 'The browser retries the same send')).toBeVisible();
  await second.getByRole('button', { name: 'Next', exact: true }).click();
  await second.getByRole('tab', { name: 'First send' }).click();
  await expect(heading(second, 'The browser sends your text')).toBeVisible();
});

test('Explorer follows a relation with the keyboard and marks its peer', async ({ page }) => {
  await page.goto(lab('explorer'));
  const figure = screen(page, 'places');
  await ready(figure);
  await figure.getByRole('button', { name: 'Core Related', exact: true }).click();
  await expect(heading(figure, 'Core')).toBeVisible();
  await expect(figure.getByText('Pipal host / Node.js')).toBeVisible();
  await figure.getByRole('button', { name: 'Pi Durable Commits admissions' }).press('Enter');
  await expect(heading(figure, 'Pi Durable')).toBeVisible();
  await expect(figure.getByRole('button', { name: 'durable.sqlite Related', exact: true })).toBeVisible();
});

test('FileTree opens a folder and reveals a line body in place', async ({ page }) => {
  await page.goto(lab('filetree'));
  const figure = screen(page, 'storage');
  await ready(figure);
  const folder = figure.getByRole('button', { name: 'Contents of uploads/' });
  await expect(folder).toHaveAttribute('aria-expanded', 'false');
  await folder.click();
  await expect(figure.getByText('metadata.json', { exact: true })).toBeVisible();
  const file = figure.getByRole('button', { name: 'durable.sqlite', exact: true });
  await file.press('Space');
  await expect(file).toHaveAttribute('aria-expanded', 'true');
  await expect(figure.getByText(/Pi Durable stores chat entries/)).toBeVisible();
  await folder.press('Enter');
  await expect(figure.getByText('metadata.json', { exact: true })).toBeHidden();
});

test('Anatomy selects hotspots with pointer and keyboard and leaves outside arrow keys alone', async ({ page }) => {
  await page.goto(lab('anatomy'));
  const figure = screen(page, 'docker-args');
  await ready(figure);
  await figure.getByRole('button', { name: /Networking depends/ }).click();
  await expect(figure.getByRole('heading', { name: /Networking depends/ })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(figure.getByRole('heading', { name: /Read-only root/ })).toBeVisible();
  await page.getByRole('link', { name: /Figure lab/ }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(figure.getByRole('heading', { name: /Read-only root/ })).toBeVisible();
  await figure.getByRole('button', { name: 'Next', exact: true }).press('Enter');
  await expect(figure.getByRole('heading', { name: /Keep the process/ })).toBeVisible();
});

test('Compare picks mobile columns and filters rows', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(lab('compare'));
  const figure = screen(page, 'project-filters');
  await figure.scrollIntoViewIfNeeded();
  await ready(figure);
  await expect(figure.getByRole('columnheader')).toHaveCount(2);
  const header = figure.getByRole('columnheader', { name: /Host reader/ });
  expect((await header.boundingBox()).width).toBeGreaterThan(180);
  await figure.getByRole('button', { name: 'Docker', exact: true }).click();
  await expect(figure.getByRole('columnheader')).toHaveCount(3);
  await figure.getByRole('button', { name: 'Development workspace', exact: true }).press('Space');
  await expect(figure.getByRole('columnheader', { name: /Host reader/ })).toBeHidden();
  await expect(figure.getByRole('columnheader', { name: /Development workspace/ })).toBeVisible();
  await figure.getByRole('button', { name: 'Execution', exact: true }).click();
  await expect(figure.getByRole('rowheader', { name: 'Network access' })).toBeVisible();
  await expect(figure.getByRole('rowheader', { name: 'Where files live' })).toBeHidden();
  await figure.getByRole('button', { name: 'All rows' }).press('Enter');
  await expect(figure.getByRole('rowheader', { name: 'Where files live' })).toBeVisible();
});

test('Quiz marks a choice, reveals the answer and resets focus', async ({ page }) => {
  await page.goto(lab('quiz'));
  const figure = screen(page, 'message-quiz');
  await ready(figure);
  const wrong = figure.getByRole('button', { name: /^The host cancels it/ });
  const correct = figure.getByRole('button', { name: /^The host keeps running it/ });
  await wrong.click();
  await expect(wrong).toHaveAttribute('data-result', 'wrong');
  await expect(correct).toHaveAttribute('data-result', 'correct');
  await expect(figure.getByText(/Closing the tab ends its watch/)).toBeVisible();
  await figure.getByRole('button', { name: 'Try again' }).press('Enter');
  await expect(wrong).toBeFocused();
  await expect(figure.getByText(/Closing the tab ends its watch/)).toBeHidden();
  await correct.press('Space');
  await expect(figure.getByText('Correct.', { exact: true })).toBeVisible();
});

test('StreamPlayer steps through a drop, plays from a fresh snapshot and restarts', async ({ page }) => {
  await page.goto(lab('streamplayer'));
  const figure = screen(page, 'reconnect');
  await ready(figure);
  await page.clock.install();
  const step = figure.getByRole('button', { name: 'Step', exact: true });
  await step.click();
  await expect(figure.getByText('Assistant · partial')).toBeVisible();
  await step.press('Enter');
  await expect(figure.getByText('Reconnecting…')).toBeVisible();
  await step.click();
  await expect(figure.locator('[aria-current=step]')).toContainText('reconnect');
  await expect(figure.getByText('Pi Durable stores the conversation in', { exact: true })).toBeVisible();
  await figure.getByLabel('Speed').selectOption('2');
  await figure.getByRole('button', { name: 'Play', exact: true }).press('Space');
  await figure.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.clock.runFor(450);
  await expect(figure.getByText('4 of 5')).toBeVisible();
  await figure.getByRole('button', { name: 'Play', exact: true }).click();
  await page.clock.runFor(450);
  await expect(figure.getByText('Pi Durable stores the conversation in durable.sqlite.', { exact: true })).toBeVisible();
  await figure.getByRole('button', { name: 'Restart' }).press('Enter');
  await expect(figure.getByText('1 of 5')).toBeVisible();
});

test('Walkthrough shows complete hops and keeps seven lane labels on single lines', async ({ page }) => {
  await page.goto(lab('walkthrough'));
  const diagram = screen(page, 'retry').getByRole('list', { name: 'Sequence diagram' });
  const last = diagram.getByRole('button', { name: /Step 9:.*delta/ });
  await expect(last).toBeVisible();
  const spacing = await diagram.evaluate(list => {
    const first = list.querySelector('li:first-child');
    const last = list.querySelector('li:last-child');
    const bounds = list.getBoundingClientRect();
    return {
      top: first.getBoundingClientRect().top - bounds.top,
      bottom: bounds.bottom - last.getBoundingClientRect().bottom,
      overflows: list.scrollHeight > list.clientHeight,
    };
  });
  expect(spacing.top).toBeGreaterThan(0);
  expect(spacing.bottom).toBe(spacing.top);
  expect(spacing.overflows).toBe(false);

  for (const width of [1440, 660, 390, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(lab('chapter'));
    const figure = screen(page, 'chapter-send');
    const lanes = figure.locator('.lane');
    await expect(lanes).toHaveCount(7);
    await expect(lanes.last()).toHaveAttribute('title', /uploads\/<id>\/metadata.json/);
    const singleLines = await lanes.locator('strong, small').evaluateAll(labels =>
      labels.every(label => label.scrollHeight <= label.clientHeight && getComputedStyle(label).whiteSpace === 'nowrap'));
    expect(singleLines).toBe(true);
    const first = figure.getByRole('button', { name: /Step 1:/ });
    const second = figure.getByRole('button', { name: /Step 2:/ });
    const firstBounds = await first.boundingBox();
    expect((await second.boundingBox()).y).toBe(firstBounds.y + firstBounds.height);
    const label = await first.locator('.hop-label').boundingBox();
    const shaft = await first.locator('.shaft').boundingBox();
    expect(Math.abs(label.x + label.width / 2 - shaft.x - shaft.width / 2)).toBeLessThan(1);
  }
});

test('FileTree aligns names and layer dots at the same depth', async ({ page }) => {
  await page.goto(lab('filetree'));
  const figure = screen(page, 'storage');
  const names = ['durable.sqlite', 'uploads/', 'access-token', 'passkeys/'];
  for (const width of [1440, 360]) {
    await page.setViewportSize({ width, height: 900 });
    const positions = await Promise.all(names.map(async name => {
      const code = figure.getByText(name, { exact: true });
      const dot = code.locator('xpath=preceding-sibling::span');
      return [(await code.boundingBox()).x, (await dot.boundingBox()).x];
    }));
    for (const position of positions) expect(position).toEqual(positions[0]);
  }
});

test('Compare shows two columns at text width and hides the picker for a pair', async ({ page }) => {
  await page.goto(lab('chapter'));
  const several = screen(page, 'chapter-compare');
  const pair = screen(page, 'chapter-pair');
  await expect(several.getByRole('columnheader')).toHaveCount(3);
  await expect(several.getByRole('group', { name: 'Columns' })).toBeVisible();
  await expect(pair.getByRole('columnheader')).toHaveCount(3);
  await expect(pair.getByRole('group', { name: 'Columns' })).toBeHidden();

  await page.setViewportSize({ width: 540, height: 900 });
  await expect(pair.getByRole('columnheader')).toHaveCount(3);
  await expect(pair.getByRole('group', { name: 'Columns' })).toBeHidden();

  await page.setViewportSize({ width: 360, height: 844 });
  await expect(several.getByRole('columnheader')).toHaveCount(2);
  await expect(pair.getByRole('columnheader')).toHaveCount(2);
  await expect(pair.getByRole('group', { name: 'Columns' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('Quiz keeps feedback at its natural single-line size beside long answers', async ({ page }) => {
  for (const theme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: theme });
    for (const width of [360, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(lab('quiz'));
      for (const id of ['message-quiz', 'reconnect-quiz']) {
        const figure = screen(page, id);
        const question = figure.getByRole('group', { name: /You reconnect while/ });
        await question.scrollIntoViewIfNeeded();
        await ready(figure);
        const buttons = question.getByRole('button');
        await buttons.nth(0).click();
        await expect(buttons.nth(0)).toHaveAttribute('data-result', 'correct');
        await figure.getByRole('button', { name: 'Try again' }).click();
        await buttons.nth(1).click();
        await expect(buttons.nth(1)).toHaveAttribute('data-result', 'wrong');
        const badges = question.locator('small');
        await expect(badges).toHaveCount(2);
        expect(await badges.evaluateAll(items => items.every(badge => {
          const box = badge.getBoundingClientRect();
          const option = badge.parentElement.getBoundingClientRect();
          const style = getComputedStyle(badge);
          return style.whiteSpace === 'nowrap' && style.flexShrink === '0' &&
            badge.scrollWidth <= badge.clientWidth && box.right < option.right;
        }))).toBe(true);
      }
    }
  }
});

test('Explorer reveals the selected heading on a phone without moving focus', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 480 });
  for (const reducedMotion of ['reduce', 'no-preference']) {
    await page.emulateMedia({ reducedMotion });
    await page.goto(lab('explorer'));
    const figure = screen(page, 'places');
    await ready(figure);
    const core = figure.getByRole('button', { name: 'Core Related', exact: true });
    await expect(heading(figure, 'Hono')).not.toBeInViewport();
    await core.click();
    await expect(heading(figure, 'Core')).toBeInViewport({ ratio: 1 });
    await expect(figure.getByRole('button', { name: 'Core Selected', exact: true })).toBeFocused();
  }
});

test('FileTree uses the same short connector across nesting levels and entries', async ({ page }) => {
  await page.goto(lab('chapter'));
  const figure = screen(page, 'chapter-tree');
  await figure.scrollIntoViewIfNeeded();
  await ready(figure);
  await figure.getByRole('button', { name: 'Contents of uploads/' }).click();
  const connectors = await figure.locator('.branch > li').evaluateAll(rows => rows
    .filter(row => row.getClientRects().length)
    .map(row => Number.parseFloat(getComputedStyle(row, '::after').inlineSize)));
  expect(connectors.length).toBeGreaterThan(7);
  expect(new Set(connectors).size).toBe(1);
  expect(connectors[0]).toBeGreaterThan(0);
  expect(connectors[0]).toBeLessThan(24);
});
