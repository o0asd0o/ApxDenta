import { cn } from '@/lib/utils';
import { assetColors, assetIcons } from '@repo/schemas';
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
import { colors } from '../__constants';
import type { Account } from '../__types';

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

type Props = {
  account: Pick<Account, 'color' | 'icon'>;
  muted?: boolean;
  className?: string;
};
export function AccountIcon({ account, muted, className }: Props) {
  const color = assetColors.find((c) => c === account.color) ?? 'mint';
  const icon = assetIcons.find((i) => i === account.icon) ?? 'cash';
  const SymbolIcon =
    icon in symbols ? symbols[icon as keyof typeof symbols] : null;
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-grid shrink-0 place-items-center rounded-[20%] size-13 text-[#2d3446] [&>svg]:size-[67%]',
        muted && 'text-[#80899f]',
        className,
      )}
      style={{ backgroundColor: muted ? '#e3e5eb' : colors[color] }}
    >
      {SymbolIcon ? (
        <SymbolIcon strokeWidth={2.6} />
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
}
