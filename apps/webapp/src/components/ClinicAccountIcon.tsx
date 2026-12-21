import { type AssetDetails, assetColors, assetIcons } from '@repo/schemas';
import {
  Hospital,
  Landmark,
  PackageOpen,
  ReceiptText,
  Stethoscope,
  UserRound,
  Wallet,
  Wrench,
} from 'lucide-react';
import type React from 'react';

import { cn } from '@/lib/utils';

export const CLINIC_ACCOUNT_COLORS = {
  slate: { backgroundColor: '#8792a9', color: '#333f60' },
  blue: { backgroundColor: '#62afff', color: '#124f99' },
  rose: { backgroundColor: '#ed5384', color: '#761039' },
  coral: { backgroundColor: '#f78273', color: '#942e28' },
  yellow: { backgroundColor: '#fce064', color: '#91600c' },
  lime: { backgroundColor: '#b1e87c', color: '#41731e' },
  mint: { backgroundColor: '#73dfc4', color: '#0b695e' },
  violet: { backgroundColor: '#8c85e3', color: '#413090' },
  pink: { backgroundColor: '#edace9', color: '#893685' },
  gray: { backgroundColor: '#c1c4ce', color: '#525c73' },
} satisfies Record<
  AssetDetails['color'],
  { backgroundColor: string; color: string }
>;

const symbols = {
  building: Hospital,
  receipt: ReceiptText,
  supplies: PackageOpen,
  wallet: Wallet,
  bank: Landmark,
  tools: Wrench,
  staff: UserRound,
  treatment: Stethoscope,
};

export type ClinicAccountAppearance = {
  color: string;
  icon: string;
};

type Props = {
  account: ClinicAccountAppearance;
  muted?: boolean;
  className?: string;
};

export const ClinicAccountIcon: React.FC<Props> = ({
  account,
  muted,
  className,
}) => {
  const color = assetColors.find((c) => c === account.color) ?? 'mint';
  const icon = assetIcons.find((i) => i === account.icon) ?? 'cash';

  const SymbolIcon =
    icon in symbols ? symbols[icon as keyof typeof symbols] : null;

  return (
    <span
      aria-hidden="true"
      data-account-icon={icon}
      data-account-color={color}
      className={cn(
        'inline-grid shrink-0 place-items-center rounded-[20%] size-13 [&>svg]:size-[67%]',
        muted && 'bg-[#e3e5eb] text-[#80899f]',
        className,
      )}
      style={muted ? undefined : CLINIC_ACCOUNT_COLORS[color]}
    >
      {SymbolIcon ? (
        <SymbolIcon strokeWidth={2.25} />
      ) : (
        <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
          {icon === 'cash' && (
            <>
              <rect x="6" y="5" width="24" height="16" rx="2" />
              <rect
                x="2"
                y="10"
                width="24"
                height="16"
                rx="2"
                fill={muted ? '#d0d3de' : 'white'}
              />
              <circle cx="14" cy="18" r="4" />
              <path d="M4 12h5a5 5 0 0 1-5 5zm20 0v5a5 5 0 0 1-5-5zM4 24v-5a5 5 0 0 1 5 5zm20 0h-5a5 5 0 0 1 5-5z" />
            </>
          )}
          {icon === 'stock' && (
            <>
              <rect x="9" y="3" width="14" height="4" rx="1.5" />
              <rect
                x="6"
                y="8"
                width="20"
                height="21"
                rx="4"
                fill={muted ? '#ccd1dd' : 'white'}
              />
              <path d="M6 12q0-4 4-4h12q4 0 4 4zm0 12h20v1q0 4-4 4H10q-4 0-4-4zm8-10h4v2h2v4h-2v2h-4v-2h-2v-4h2z" />
            </>
          )}
          {icon === 'tooth' && (
            <>
              <path
                fill={muted ? 'currentColor' : 'white'}
                d="M15 6C7 2 2 7 4 15c1 3 3 13 6 13 3 0 2-9 6-9s3 9 6 9c2 0 4-8 5-13 2-9-5-12-12-9Z"
              />
              <circle cx="23" cy="9" r="6" />
              <path d="M20 9h6m-3-3v6" stroke="white" strokeWidth="2" />
            </>
          )}
          {icon === 'pills' && (
            <>
              <g transform="rotate(35 12 15)">
                <rect x="6" y="1" width="12" height="28" rx="6" />
                <path
                  d="M6 15V7a6 6 0 0 1 12 0v8"
                  fill={muted ? '#a3acc0' : 'white'}
                />
              </g>
              <ellipse cx="22" cy="23" rx="9" ry="6" />
              <path
                d="M15 22q7 4 14-1"
                fill="none"
                stroke="white"
                strokeWidth="1.4"
              />
            </>
          )}
        </svg>
      )}
    </span>
  );
};

export default ClinicAccountIcon;
