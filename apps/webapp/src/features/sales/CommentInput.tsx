import { SendHorizontal } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

type Props = {
  target?: string;
  cancel?: () => void;
  submit: (description: string, clear: () => void) => void;
  busy: boolean;
};

function focusReply(node: HTMLTextAreaElement | null) {
  node?.focus();
}

const CommentInput: React.FC<Props> = ({ target, cancel, submit, busy }) => {
  const [text, setText] = useState('');
  const label = target ? 'Reply to ' + target : 'Add a comment';

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();

        if (!busy && text.trim()) submit(text.trim(), () => setText(''));
      }}
    >
      <div className="flex items-end gap-1 rounded-2xl bg-slate-100 p-1 pl-3 focus-within:ring-2 focus-within:ring-primary/40">
        <textarea
          ref={target ? focusReply : undefined}
          className="min-h-9 max-h-40 min-w-0 flex-1 resize-none bg-transparent py-2 outline-none [field-sizing:content] placeholder:text-slate-500"
          aria-label={target ? label : 'Comment'}
          rows={1}
          placeholder={label}
          value={text}
          disabled={busy}
          maxLength={1000}
          onChange={(event) => setText(event.target.value)}
        />
        <button
          type="submit"
          aria-label={target ? 'Post reply' : 'Add comment'}
          disabled={!text.trim() || busy}
          className="grid size-9 cursor-pointer place-items-center rounded-full bg-primary text-white disabled:cursor-default disabled:bg-transparent disabled:text-slate-400"
        >
          <SendHorizontal size={18} />
        </button>
      </div>
      {cancel && (
        <button
          type="button"
          className="mt-1 cursor-pointer px-3 py-2 text-xs font-medium text-slate-600 hover:text-primary"
          disabled={busy}
          onClick={cancel}
        >
          Cancel reply
        </button>
      )}
    </form>
  );
};

export default CommentInput;
