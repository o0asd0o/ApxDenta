export type PeripheralSetUnitSummary = {
  id: string;
  identifier: string;
  peripheralName: string;
  peripheralSku?: string;
};

export type PeripheralSetDisplayInput = {
  id: string;
  name: string;
  description?: string | null;
  assignedUnits?: ReadonlyArray<PeripheralSetUnitSummary>;
};

export const formatPeripheralUnitLabel = (
  unit: PeripheralSetUnitSummary,
): string => {
  const name = unit.peripheralName.trim();
  const identifier = unit.identifier.trim();

  if (!identifier) return name;

  if (!name) return identifier;

  if (name.toLowerCase().includes(identifier.toLowerCase())) {
    return name;
  }

  return `${name} (${identifier})`;
};

export const formatPeripheralSetUnitCount = (count: number): string => {
  if (count === 0) return 'No units';

  return count === 1 ? '1 unit' : `${count} units`;
};

export const formatPeripheralSetShortId = (id: string): string => {
  return `#${id.slice(0, 6)}`;
};

export const formatPeripheralSetUnitsList = (
  units: ReadonlyArray<PeripheralSetUnitSummary>,
): string => {
  return units.map(formatPeripheralUnitLabel).join(', ');
};

export const formatPeripheralSetSubtitle = (
  set: PeripheralSetDisplayInput,
  options?: { maxUnits?: number; showShortId?: boolean },
): string => {
  const units = set.assignedUnits ?? [];
  const maxUnits = options?.maxUnits ?? 2;
  const description = set.description?.trim();

  let base: string;

  if (units.length > 0) {
    const visibleUnits = units
      .slice(0, maxUnits)
      .map(formatPeripheralUnitLabel);

    const remaining = units.length - visibleUnits.length;

    const unitPreview =
      remaining > 0
        ? `${visibleUnits.join(', ')} +${remaining} more`
        : visibleUnits.join(', ');

    base = `${formatPeripheralSetUnitCount(units.length)} · ${unitPreview}`;
  } else if (description) {
    base = `No units assigned · ${description}`;
  } else {
    base = 'No units assigned';
  }

  if (options?.showShortId) {
    return `${base} · ${formatPeripheralSetShortId(set.id)}`;
  }

  return base;
};

export const formatPeripheralSetTriggerMeta = (
  set: PeripheralSetDisplayInput,
  options?: { showShortId?: boolean },
): string | undefined => {
  const units = set.assignedUnits ?? [];
  const parts: string[] = [];

  if (units.length > 0) {
    parts.push(formatPeripheralSetUnitCount(units.length));
  }

  if (options?.showShortId) {
    parts.push(formatPeripheralSetShortId(set.id));
  }

  return parts.length > 0 ? parts.join(' · ') : undefined;
};

export const getAmbiguousPeripheralSetIds = (
  sets: ReadonlyArray<PeripheralSetDisplayInput>,
): Set<string> => {
  const groups = new Map<string, string[]>();

  for (const set of sets) {
    const key = [
      set.name.trim().toLowerCase(),
      formatPeripheralSetSubtitle(set, {
        maxUnits: Number.MAX_SAFE_INTEGER,
        showShortId: false,
      }).toLowerCase(),
    ].join('\u0000');

    const ids = groups.get(key);

    if (ids) {
      ids.push(set.id);
    } else {
      groups.set(key, [set.id]);
    }
  }

  const ambiguous = new Set<string>();

  for (const ids of groups.values()) {
    if (ids.length > 1) {
      for (const id of ids) {
        ambiguous.add(id);
      }
    }
  }

  return ambiguous;
};

export const getPeripheralSetSearchKeywords = (
  set: PeripheralSetDisplayInput,
  options?: { includeShortId?: boolean },
): string[] => {
  const units = set.assignedUnits ?? [];

  const rawKeywords = [
    set.name,
    set.description ?? '',
    ...units.flatMap((unit) => [
      unit.peripheralName,
      unit.identifier,
      unit.peripheralSku ?? '',
    ]),
    ...(options?.includeShortId
      ? [formatPeripheralSetShortId(set.id), set.id.slice(0, 6)]
      : []),
  ];

  const seen = new Set<string>();
  const keywords: string[] = [];

  for (const raw of rawKeywords) {
    const trimmed = raw.trim();

    if (!trimmed) continue;
    const normalized = trimmed.toLowerCase();

    if (seen.has(normalized)) continue;
    seen.add(normalized);
    keywords.push(trimmed);
  }

  return keywords;
};
