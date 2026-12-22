import { ChevronDown } from 'lucide-react';
import type React from 'react';
import { useId, useState } from 'react';

type Props = {
  title: string;
  heading?: 'div' | 'h2' | 'h3' | 'h4';
  preview?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
};

const DisclosureSection: React.FC<Props> = ({
  title,
  heading: Heading = 'div',
  preview,
  defaultOpen = false,
  children,
}) => {
  const [expanded, setExpanded] = useState(defaultOpen);
  const contentId = useId();

  return (
    <div className="min-w-0">
      <Heading>
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={contentId}
          onClick={() => setExpanded((open) => !open)}
          className="group flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-md text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:gap-3"
        >
          <span className="min-w-0 wrap-anywhere text-xs font-medium uppercase tracking-wide text-slate-600">
            {title}
          </span>
          <span aria-hidden="true" className="h-px min-w-3 flex-1 bg-border" />
          <span
            aria-hidden="true"
            className="grid size-6 shrink-0 place-items-center rounded-full border border-border text-slate-600 group-hover:bg-muted"
          >
            <ChevronDown className="size-4 -rotate-90 group-aria-expanded:rotate-0 motion-safe:transition-transform" />
          </span>
        </button>
      </Heading>
      {!expanded && preview && (
        <p className="pb-1 text-sm wrap-anywhere text-slate-600">{preview}</p>
      )}
      <div id={contentId} hidden={!expanded}>
        {children}
      </div>
    </div>
  );
};

export default DisclosureSection;
