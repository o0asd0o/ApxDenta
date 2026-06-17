import { useUploadFile } from '@/hooks/upload/useUploadFile';
import { Button } from '@repo/ui/components';
import { ImageIcon, Trash2, UploadCloud } from 'lucide-react';
import React, { useMemo, useState } from 'react';

const CDN_URL = import.meta.env.VITE_PUBLIC_CDN_URL as string | undefined;

type Props = {
  fileId: string | null;
  onChange: (fileId: string | null) => void;
  disabled?: boolean;
};

const cdnUrl = (id: string): string => {
  if (!CDN_URL) return id;
  if (id.startsWith('http')) return id;
  return `${CDN_URL.replace(/\/$/, '')}/${id}`;
};

export const AttachmentSection: React.FC<Props> = ({
  fileId,
  onChange,
  disabled,
}) => {
  const [uploadFile, isUploading] = useUploadFile();
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const resolvedPreview = useMemo(() => {
    if (localPreview) return localPreview;
    if (fileId) return cdnUrl(fileId);
    return null;
  }, [localPreview, fileId]);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Only image files can be uploaded as attachments.');
      return;
    }
    setErrorMessage(null);
    setLocalPreview(URL.createObjectURL(file));
    try {
      const result = await uploadFile({ file });
      setLocalPreview(null);
      onChange(result.id);
    } catch (error) {
      setLocalPreview(null);
      const message =
        error instanceof Error ? error.message : 'Failed to upload attachment.';
      setErrorMessage(message);
      onChange(null);
    }
  };

  const handleRemove = () => {
    setLocalPreview(null);
    setErrorMessage(null);
    onChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs leading-5 text-muted-foreground">
        Upload product photos, invoices, documents, etc. Image format: jpg,
        jpeg, png, and minimum size 300 x 500px.
      </p>

      {resolvedPreview ? (
        <div className="flex items-center gap-4">
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl border border-primary-100 bg-white/70">
            <img
              src={resolvedPreview}
              alt="Attachment"
              className="size-full object-cover"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={disabled || isUploading}
              isLoading={isUploading}
              loadingText="Uploading..."
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadCloud className="mr-1.5 size-4" aria-hidden />
              Replace attachment
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={disabled || isUploading}
              onClick={handleRemove}
            >
              <Trash2 className="mr-1.5 size-4 text-red-500" aria-hidden />
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || isUploading}
          className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary-200 bg-white/70 px-6 py-8 transition hover:border-primary-300 hover:bg-primary-50/30 disabled:pointer-events-none disabled:opacity-50"
        >
          <ImageIcon className="size-6 text-primary" aria-hidden />
          <span className="text-sm font-medium text-primary">
            Add attachment
          </span>
        </button>
      )}

      {errorMessage ? (
        <p className="text-xs font-medium text-destructive">{errorMessage}</p>
      ) : null}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) {
            void handleFile(file);
          }
          event.target.value = '';
        }}
      />
    </div>
  );
};
