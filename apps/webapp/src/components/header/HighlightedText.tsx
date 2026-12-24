import type React from 'react';

import { getHighlightSegments } from './fuzzy-match';

type Props = {
  text: string;
  query: string;
};

const HighlightedText: React.FC<Props> = ({ text, query }) => {
  if (!query.trim()) {
    return <>{text}</>;
  }

  const segments = getHighlightSegments(text, query);

  return (
    <>
      {segments.map((segment) =>
        segment.matched ? (
          <mark
            key={`${segment.start}-${segment.end}`}
            data-slot="search-highlight"
            className="rounded-[2px] bg-primary/15 font-semibold text-primary-900 dark:bg-indigo-500/30 dark:text-indigo-100"
          >
            {segment.text}
          </mark>
        ) : (
          <span key={`${segment.start}-${segment.end}`}>{segment.text}</span>
        ),
      )}
    </>
  );
};

export default HighlightedText;
