import type { AssetDetails } from '@repo/schemas';
export const colors = {
  slate: '#8792a9',
  blue: '#62afff',
  rose: '#ed5384',
  coral: '#f78273',
  yellow: '#fce064',
  lime: '#b1e87c',
  mint: '#73dfc4',
  violet: '#8c85e3',
  pink: '#edace9',
  gray: '#c1c4ce',
} satisfies Record<AssetDetails['color'], string>;
