import type { AssetDetails } from '@repo/schemas';

export const colors = {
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
