import { useUploadFile } from '@/hooks/upload/useUploadFile';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components';
import { Circle, ImageIcon, Tag, Trash2, User } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import type {
  PeripheralProductEditFormValues,
  PeripheralProductFormValues,
} from '../form-schema';

type FormValues = PeripheralProductFormValues | PeripheralProductEditFormValues;

type Props = {
  form: UseFormReturn<FormValues>;
  fileId: string | null;
  onFileChange: (fileId: string | null) => void;
  disabled?: boolean;
};

const CDN_URL = import.meta.env.VITE_PUBLIC_CDN_URL as string | undefined;

const cdnUrl = (id: string): string => {
  if (!CDN_URL) return id;
  if (id.startsWith('http')) return id;
  return `${CDN_URL.replace(/\/$/, '')}/${id}`;
};

const STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'ARCHIVED', label: 'Archived' },
] as const;

export const LeftColumnPanel: React.FC<Props> = ({
  form,
  fileId,
  onFileChange,
  disabled,
}) => {
  const [uploadFile, isUploading] = useUploadFile();
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const resolvedPreview = useMemo(() => {
    if (localPreview) return localPreview;
    if (fileId) return cdnUrl(fileId);
    return null;
  }, [localPreview, fileId]);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setUploadError('Only image files are supported.');
      return;
    }
    setUploadError(null);
    setLocalPreview(URL.createObjectURL(file));
    try {
      const result = await uploadFile({ file });
      setLocalPreview(null);
      onFileChange(result.id);
    } catch (error) {
      setLocalPreview(null);
      const message = error instanceof Error ? error.message : 'Upload failed.';
      setUploadError(message);
      onFileChange(null);
    }
  };

  const handleRemoveImage = () => {
    setLocalPreview(null);
    setUploadError(null);
    onFileChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Upload photo */}
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled || isUploading}
        className="group relative flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary-200 bg-white/80 transition hover:border-primary-300 hover:bg-primary-50/30 disabled:pointer-events-none disabled:opacity-50"
      >
        {resolvedPreview ? (
          <>
            <img
              src={resolvedPreview}
              alt="Product"
              className="absolute inset-0 size-full rounded-2xl object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/40 opacity-0 transition group-hover:opacity-100">
              <span className="text-sm font-medium text-white">
                Replace photo
              </span>
            </div>
          </>
        ) : (
          <>
            <ImageIcon className="size-8 text-primary" aria-hidden />
            <span className="text-sm font-medium text-primary">
              Upload photo
            </span>
          </>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
            e.target.value = '';
          }}
        />
      </button>

      {uploadError ? (
        <p className="text-xs font-medium text-destructive">{uploadError}</p>
      ) : null}

      {resolvedPreview ? (
        <button
          type="button"
          onClick={handleRemoveImage}
          disabled={disabled || isUploading}
          className="inline-flex items-center gap-1.5 self-start text-xs font-medium text-destructive transition hover:underline disabled:pointer-events-none disabled:opacity-50"
        >
          <Trash2 className="size-3.5" aria-hidden />
          Remove photo
        </button>
      ) : null}

      {/* Assign to */}
      <FormField
        control={form.control}
        name="assignTo"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Assign to
            </FormLabel>
            <div className="flex items-center gap-2 rounded-xl border border-primary-100 bg-white/80 px-3 py-2.5">
              <User className="size-4 text-muted-foreground" aria-hidden />
              <FormControl>
                <input
                  type="text"
                  placeholder="Select assign"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                  {...field}
                />
              </FormControl>
            </div>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Tags */}
      <FormField
        control={form.control}
        name="tags"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Tags
            </FormLabel>
            <div className="flex items-center gap-2 rounded-xl border border-primary-100 bg-white/80 px-3 py-2.5">
              <Tag className="size-4 text-muted-foreground" aria-hidden />
              <FormControl>
                <input
                  type="text"
                  placeholder="Add tags"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                  {...field}
                />
              </FormControl>
            </div>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Status */}
      <FormField
        control={form.control}
        name="status"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Status
            </FormLabel>
            <div className="flex items-center gap-2 rounded-xl border border-primary-100 bg-white/80 px-3 py-2.5">
              <Circle
                className="size-4 fill-current text-muted-foreground"
                aria-hidden
              />
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger className="h-auto border-0 bg-transparent p-0 text-sm shadow-none ring-0 focus:ring-0">
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {STATUS_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};
