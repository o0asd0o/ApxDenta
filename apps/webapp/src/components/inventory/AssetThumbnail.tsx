import { Armchair, Drill, Microscope, Pill } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

import { assetFileUrl } from './asset-file-url';

type Props = {
  url?: string | null;
  category?: string;
};

export const AssetThumbnail: React.FC<Props> = ({ url, category }) => {
  const [failed, setFailed] = useState<string>();

  const Icon =
    category === 'MAIN_EQUIPMENT'
      ? Armchair
      : category === 'SUPPORT_EQUIPMENT'
        ? Drill
        : category === 'DIAGNOSTIC_EQUIPMENT'
          ? Microscope
          : Pill;

  return (
    <span
      aria-hidden
      className="inline-grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-white text-grayish-blue"
    >
      {url && failed !== url ? (
        <img
          src={assetFileUrl(url)}
          alt=""
          className="size-full object-contain"
          loading="lazy"
          onError={() => setFailed(url)}
        />
      ) : (
        <Icon className="size-[18px]" strokeWidth={1.5} />
      )}
    </span>
  );
};

export default AssetThumbnail;
