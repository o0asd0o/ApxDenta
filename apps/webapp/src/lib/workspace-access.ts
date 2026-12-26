import type { useViewer } from '@/hooks/use-viewer';

export type Viewer = NonNullable<ReturnType<typeof useViewer>>;

const sections = new Map<string, keyof Viewer['permissions']>([
  ['staff-list', 'staff'],
  ['accounts', 'finance'],
  ['expenses', 'finance'],
  ['purchases', 'finance'],
  ['payment-methods', 'billing'],
  ['sales', 'billing'],
  ['bills', 'billing'],
  ['stocks', 'physicalAsset'],
  ['peripherals', 'physicalAsset'],
]);

export function canOpenWorkspace(path: string, viewer: Viewer) {
  const section = path.split('/')[1] ?? '';

  if (section === 'my-profile') return !!viewer.staffId;
  const permission = sections.get(section) ?? 'clinic';

  return viewer.permissions[permission];
}
