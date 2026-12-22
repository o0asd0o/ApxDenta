import { Button } from '@repo/ui/components';
import { Trash2 } from 'lucide-react';
import type React from 'react';

import { field } from './__helpers';
import type { Line } from './__types';

type Props = { lines: Line[]; change: (lines: Line[]) => void };

const LineEditor: React.FC<Props> = ({ lines, change }) => {
  const update = (index: number, patch: Partial<Line>) =>
    change(
      lines.map((line, i) => (i === index ? { ...line, ...patch } : line)),
    );

  return (
    <div className="grid gap-3">
      {lines.map((line, index) => (
        <div
          key={index}
          className="grid grid-cols-2 gap-2 rounded-xl border p-3"
        >
          <select
            className={field}
            aria-label="Category"
            value={line.category}
            onChange={(event) =>
              update(index, {
                category: event.target.value as Line['category'],
              })
            }
          >
            <option>Treatment</option>
            <option>Component</option>
            <option>Medicine</option>
          </select>
          <button
            type="button"
            aria-label="Remove item"
            className="justify-self-end text-slate-500"
            disabled={lines.length === 1}
            onClick={() => change(lines.filter((_, i) => i !== index))}
          >
            <Trash2 size={17} />
          </button>
          <input
            className={field + ' col-span-2'}
            required
            aria-label="Item name"
            placeholder="Item name"
            value={line.name}
            maxLength={200}
            onChange={(event) => update(index, { name: event.target.value })}
          />
          <label>
            Quantity
            <input
              className={field}
              required
              type="number"
              min="1"
              max="9999"
              value={line.quantity || ''}
              onChange={(event) =>
                update(index, { quantity: Number(event.target.value) })
              }
            />
          </label>
          <label>
            Line total (₱)
            <input
              required
              className={field}
              type="number"
              min="0"
              step="0.01"
              value={line.amount}
              onChange={(event) =>
                update(index, { amount: event.target.value })
              }
            />
          </label>
        </div>
      ))}
      <Button
        variant="outline"
        type="button"
        disabled={lines.length >= 100}
        onClick={() =>
          change([
            ...lines,
            { category: 'Treatment', name: '', quantity: 1, amount: '' },
          ])
        }
      >
        Add item
      </Button>
    </div>
  );
};

export default LineEditor;
