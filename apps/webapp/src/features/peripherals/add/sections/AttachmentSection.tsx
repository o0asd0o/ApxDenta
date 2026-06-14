import { useUploadFile } from '@/hooks/upload/useUploadFile';
import { extractFileIdFromUrl } from '@/lib/utils';
import { Button } from '@repo/ui/components';
import {
  CheckCircle2,
  FileImage,
  ImageIcon,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';

const CDN_URL = import.meta.env.VITE_PUBLIC_CDN_URL as string | undefined;

type Props = {
  /** The existing file id (from a server-loaded product) when editing. */
  fileId: string | null;
  /** Called whenever the resolved file id changes (after upload or removal). */
  onChange: (fileId: string | null) => void;
  /** Disables the controls while the parent form is submitting. */
  disabled?: boolean;
};

const cdnUrl = (fileId: string): string => {
  if (!CDN_URL) return fileId;
  if (fileId.startsWith('http')) return fileId;
  return `${CDN_URL.replace(/\/$/, '')}/${fileId}`;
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

  useEffect(() => {
    setErrorMessage(null);
  }, []);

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

  const filename = useMemo(() => {
    if (localPreview) return 'New attachment (uploading...)';
    if (fileId) return extractFileIdFromUrl(fileId) || fileId;
    return null;
  }, [localPreview, fileId]);

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <div
        className="flex h-32 w-full items-center justify-center overflow-hidden rounded-2xl border border-dashed border-primary-100 bg-white/70 md:w-40"
        aria-label="Attachment preview"
      >
        {resolvedPreview ? (
          <img
            src={resolvedPreview}
            alt={filename ?? 'Peripheral attachment'}
            className="size-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-1 text-muted-foreground">
            <ImageIcon className="size-6" aria-hidden />
            <span className="text-[11px] uppercase tracking-wide">
              No attachment
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <p className="text-sm text-foreground">
          {fileId
            ? 'An attachment is already linked to this product. Replace it to upload a new image, or remove it to clear.'
            : 'Upload an image of the peripheral product. The file is stored in the existing object storage and the link is saved on the product row.'}
        </p>
        {filename ? (
          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <FileImage className="size-3.5" aria-hidden />
            <span className="truncate font-mono">{filename}</span>
            {fileId ? (
              <CheckCircle2 className="size-3.5 text-green-600" aria-hidden />
            ) : null}
          </p>
        ) : null}
        {errorMessage ? (
          <p className="text-xs font-medium text-destructive">{errorMessage}</p>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            disabled={disabled || isUploading}
            isLoading={isUploading}
            loadingText="Uploading..."
            onClick={() => fileInputRef.current?.click()}
          >
            <UploadCloud className="mr-1.5 size-4" aria-hidden />
            {fileId ? 'Replace attachment' : 'Upload attachment'}
          </Button>
          {fileId || localPreview ? (
            <Button
              type="button"
              variant="ghost"
              disabled={disabled || isUploading}
              onClick={handleRemove}
            >
              <Trash2 className="mr-1.5 size-4 text-red-500" aria-hidden />
              Remove
            </Button>
          ) : null}
        </div>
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
    </div>
  );
};
