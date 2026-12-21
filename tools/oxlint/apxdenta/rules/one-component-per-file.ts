import { defineRule } from '@oxlint/plugins';

import { collectComponents, isTestFile } from '../shared/react-components.ts';

/** Disallow more than one React component declaration in a single file. */
export const oneComponentPerFileRule = defineRule({
  meta: {
    type: 'problem',
    docs: {
      description:
        'Allow exactly one React component per file. Split additional components into their own files.',
    },
    messages: {
      multipleComponents:
        'This file declares {{count}} components ({{names}}). Move `{{name}}` into its own file so every file owns exactly one component.',
    },
  },
  createOnce(context) {
    return {
      Program(program) {
        if (isTestFile(context.filename)) return;

        const components = collectComponents(program, context.sourceCode);
        if (components.length < 2) return;

        const names = components.map((component) => component.name).join(', ');
        for (const component of components.slice(1)) {
          context.report({
            node: component.node,
            messageId: 'multipleComponents',
            data: {
              count: String(components.length),
              names,
              name: component.name,
            },
          });
        }
      },
    };
  },
});
