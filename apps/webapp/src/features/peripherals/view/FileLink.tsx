'use client';

import { ArrowUpRight, Paperclip } from 'lucide-react';
import type React from 'react';

import { assetFileUrl } from '@/components/inventory/asset-file-url';

type Props = {
  url: string;
  name: string;
};

const FileLink: React.FC<Props> = ({ url, name }) => {
  return (
    <a
      href={assetFileUrl(url)}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-2 py-1 text-sm text-primary hover:underline"
    >
      <Paperclip className="size-4 shrink-0" aria-hidden />
      <span>{name}</span>
      <ArrowUpRight className="size-4 shrink-0" aria-hidden />
    </a>
  );
};

export default FileLink;
