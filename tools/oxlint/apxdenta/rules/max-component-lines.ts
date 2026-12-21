import { defineRule } from '@oxlint/plugins';

import { collectComponents, isTestFile } from '../shared/react-components.ts';

type Options = {
  readonly maxLines?: number;
};

/** Keep component files small enough to read in one pass. */
export const maxComponentLinesRule = defineRule({
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Limit the size of a file that declares a React component. Split larger components into focused child components.',
    },
    messages: {
      tooManyLines:
        'This component file holds {{lines}} lines; the limit is {{maxLines}}. Extract child components, hooks, or helpers into their own files.',
    },
    schema: [
      {
        type: 'object',
        properties: {
          maxLines: { type: 'number' },
        },
        additionalProperties: false,
      },
    ],
    defaultOptions: [{ maxLines: 200 }],
  },
  createOnce(context) {
    const options = (context.options?.[0] ?? {}) as Options;
    const maxLines = options.maxLines ?? 200;

    return {
      Program(program) {
        if (isTestFile(context.filename)) return;

        const components = collectComponents(program, context.sourceCode);
        if (components.length === 0) return;

        const lines = context.sourceCode.lines.length;
        if (lines <= maxLines) return;

        context.report({
          node: components[0]?.node ?? program,
          messageId: 'tooManyLines',
          data: { lines: String(lines), maxLines: String(maxLines) },
        });
      },
    };
  },
});
