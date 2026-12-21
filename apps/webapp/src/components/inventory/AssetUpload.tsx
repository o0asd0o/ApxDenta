import { FilePlus, ImageIcon, Trash2 } from 'lucide-react';
import type React from 'react';
import { useRef, useState } from 'react';

import { useUploadFile } from '@/hooks/upload/useUploadFile';
import { cn } from '@/lib/utils';

import { assetFileUrl } from './asset-file-url';

export type AssetFile = { id: string; url: string; name?: string };

type Props = {
  initial?: AssetFile | null;
  onChange: (id: string | null) => void;
  onUploading: (busy: boolean) => void;
  disabled?: boolean;
  document?: boolean;
};

export const AssetUpload: React.FC<Props> = ({
  initial,
  onChange,
  onUploading,
  disabled,
  document = false,
}: Props) => {
  const [upload, isUploading] = useUploadFile();
  const [file, setFile] = useState(initial);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const label = document ? 'attachment' : 'photo';

  const accept = document
    ? 'image/png,image/jpeg,application/pdf'
    : 'image/png,image/jpeg';

  async function select(next: File) {
    if (!accept.split(',').includes(next.type)) {
      setError(document ? 'Choose a JPG, PNG or PDF.' : 'Choose a JPG or PNG.');

      return;
    }

    setError('');
    onUploading(true);

    try {
      const result = await upload({ file: next });
      setFile({ id: result.id, url: result.fileUrl, name: result.fileName });
      onChange(result.id);
    } catch {
      setError('Upload failed. Try again.');
    } finally {
      onUploading(false);
    }
  }

  const Icon = document ? FilePlus : ImageIcon;

  return (
    <div className="flex min-w-0 flex-col items-start gap-2">
      <button
        type="button"
        disabled={disabled || isUploading}
        aria-label={
          file
            ? `Replace ${label}`
            : document
              ? 'Add attachment'
              : 'Upload photo'
        }
        onClick={() => input.current?.click()}
        className={cn(
          'group relative flex aspect-square flex-col items-center justify-center gap-3 overflow-hidden rounded-md border border-dashed border-gray-300 text-xs font-medium hover:border-primary disabled:opacity-60',
          document
            ? 'size-32 bg-white'
            : 'w-full max-w-44 bg-[#f9fafb] text-primary ring-4 ring-gray-50',
        )}
      >
        {file && !document ? (
          <img
            alt="Product"
            className="size-full object-contain"
            src={assetFileUrl(file.url)}
          />
        ) : (
          <>
            <Icon className="size-8 text-gray-400" strokeWidth={1.5} />
            {isUploading
              ? 'Uploading…'
              : file
                ? 'Replace file'
                : document
                  ? 'Add attachment'
                  : 'Upload photo'}
          </>
        )}
      </button>
      <input
        ref={input}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(event) => {
          const next = event.target.files?.[0];
          event.target.value = '';

          if (next) void select(next);
        }}
      />
      {file && document && (
        <a
          href={assetFileUrl(file.url)}
          target="_blank"
          rel="noreferrer"
          className="max-w-full truncate text-sm text-primary"
        >
          {file.name}
        </a>
      )}
      {file && (
        <button
          type="button"
          className="inline-flex items-center gap-1 text-xs text-destructive"
          disabled={disabled || isUploading}
          onClick={() => {
            setFile(null);
            onChange(null);
            setError('');
          }}
        >
          <Trash2 className="size-3" />
          Remove {label}
        </button>
      )}
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};

export default AssetUpload;
