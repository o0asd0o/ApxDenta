import { eslintCompatPlugin } from '@oxlint/plugins';

import { componentDefinitionFormatRule } from './rules/component-definition-format.ts';
import { maxComponentLinesRule } from './rules/max-component-lines.ts';
import { noCommentsRule } from './rules/no-comments.ts';
import { oneComponentPerFileRule } from './rules/one-component-per-file.ts';

/** ApxDenta rules for component shape, file ownership, and comment discipline. */
const apxDentaPlugin = eslintCompatPlugin({
  meta: { name: 'apxdenta' },
  rules: {
    'component-definition-format': componentDefinitionFormatRule,
    'max-component-lines': maxComponentLinesRule,
    'no-comments': noCommentsRule,
    'one-component-per-file': oneComponentPerFileRule,
  },
});

export default apxDentaPlugin;
