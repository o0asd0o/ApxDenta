import { defineRule } from '@oxlint/plugins';

const ALLOWED_COMMENT_PATTERNS = [
  /^\s*(oxlint-disable|oxlint-enable)/u,
  /^\s*@ts-(expect-error|ignore|nocheck|check)/u,
  /^\s*\/?\s*<reference/u,
  /^\s*@jsx/u,
];

function isAllowedComment(value: string): boolean {
  return ALLOWED_COMMENT_PATTERNS.some((pattern) => pattern.test(value));
}

/** Disallow explanatory comments: code must state its intent on its own. */
export const noCommentsRule = defineRule({
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow comments. Rename, extract, or restructure the code so its intent is readable without narration. Only tool directives are allowed.',
    },
    messages: {
      bannedComment:
        'Comments are banned. Make the code self-explanatory by renaming, extracting, or simplifying it. Only tool directives such as oxlint-disable or @ts-expect-error may stay.',
    },
  },
  createOnce(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (isAllowedComment(comment.value)) continue;
          context.report({ loc: comment.loc, messageId: 'bannedComment' });
        }
      },
    };
  },
});
