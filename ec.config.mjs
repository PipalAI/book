// @ts-check
import { defineEcConfig, definePlugin } from 'astro-expressive-code';
import { pipal } from './src/data/book.ts';
import { sourceUrl } from './src/lib/verify.ts';
import { checkExcerpt, location } from './scripts/lib/excerpts.mjs';

const excerpts = definePlugin({
  name: 'Pinned source excerpts',
  hooks: {
    preprocessMetadata({ codeBlock }) {
      const { metaOptions, parentDocument } = codeBlock;
      checkExcerpt(metaOptions, codeBlock.code, location(parentDocument?.sourceFilePath));
    },
    postprocessRenderedBlockGroup({ renderData, renderedGroupContents }) {
      for (const { codeBlock } of renderedGroupContents) {
        const file = codeBlock.metaOptions.getString('title');
        if (!file || !codeBlock.metaOptions.getBoolean('source')) continue;
        renderData.groupAst.children.push({
          type: 'element', tagName: 'div', properties: { className: ['code-source'] },
          children: [{
            type: 'element', tagName: 'a', properties: { href: sourceUrl({ file }, pipal) },
            children: [{ type: 'text', value: 'View this file on GitHub ↗' }]
          }]
        });
      }
    }
  }
});

export default defineEcConfig({
  themes: ['github-light', 'github-dark'],
  useDarkModeMediaQuery: false,
  themeCssSelector: theme => `[data-theme="${theme.type}"]`,
  minSyntaxHighlightingColorContrast: 5.2,
  defaultProps: { wrap: true },
  styleOverrides: {
    borderColor: 'var(--rule-strong)',
    borderRadius: 'var(--radius-s)',
    codeFontFamily: 'var(--font-mono)',
    codeFontSize: 'var(--text-ui)',
    codePaddingInline: 'var(--space-4)',
    codePaddingBlock: 'var(--space-3)',
    frames: {
      shadowColor: 'transparent',
      editorTabBarBackground: 'var(--paper)',
      editorActiveTabBackground: 'var(--paper-sunk)',
      editorActiveTabBorderColor: 'var(--rule-strong)',
      editorActiveTabIndicatorTopColor: 'var(--accent)',
      editorBackground: 'var(--paper-sunk)',
      terminalTitlebarBackground: 'var(--paper)',
      terminalTitlebarBorderBottomColor: 'var(--rule-strong)',
      terminalBackground: 'var(--paper-sunk)',
      inlineButtonBackground: 'var(--ink-soft)'
    }
  },
  plugins: [excerpts]
});
