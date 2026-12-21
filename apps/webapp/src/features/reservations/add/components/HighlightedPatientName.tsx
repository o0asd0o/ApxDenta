import React from 'react';

type Props = {
  name: string;
  matchIndices: Set<number>;
};

type HighlightedSegment = {
  text: string;
  highlighted: boolean;
  start: number;
};

const HighlightedPatientName: React.FC<Props> = ({ name, matchIndices }) => {
  const segments = React.useMemo<HighlightedSegment[]>(() => {
    const nextSegments: HighlightedSegment[] = [];

    for (const [index, character] of Array.from(name).entries()) {
      const highlighted = matchIndices.has(index);
      const previousSegment = nextSegments[nextSegments.length - 1];

      if (previousSegment?.highlighted === highlighted) {
        previousSegment.text += character;
        continue;
      }

      nextSegments.push({
        text: character,
        highlighted,
        start: index,
      });
    }

    return nextSegments;
  }, [name, matchIndices]);

  return (
    <span className="truncate">
      {segments.map((segment) => (
        <span
          key={`${segment.start}-${segment.text}`}
          className={
            segment.highlighted
              ? 'rounded-sm font-semibold text-primary'
              : undefined
          }
        >
          {segment.text}
        </span>
      ))}
    </span>
  );
};

export default HighlightedPatientName;
