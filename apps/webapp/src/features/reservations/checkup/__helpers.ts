import type { ArchPlan, CheckupData, Draft, ToothPlan } from './__types';

function pendingRecommendations({
  history,
  toothHistory,
  treatments,
}: CheckupData): ToothPlan[] {
  if (!history) return [];
  const pending = new Map<number, ToothPlan>();

  for (const s of toothHistory) {
    if (
      s.medicalCheckupId !== history.id ||
      s.status !== 'PENDING' ||
      !s.toothNumber ||
      pending.has(s.toothNumber)
    )
      continue;

    if (
      !treatments.some(
        (t) => t.id === s.treatmentId && t.category === 'MEDICAL_SERVICE',
      )
    )
      continue;
    pending.set(s.toothNumber, {
      toothNumber: s.toothNumber,
      toothConditionId: s.toothConditionId,
      treatmentId: s.treatmentId,
      note: s.note ?? '',
      recommended: true,
      unapprovedReason: '',
    });
  }

  return [...pending.values()];
}

export function initialDraft(data: CheckupData): Draft {
  const { current, history } = data;
  const previous = current ?? history;
  const recommendations = pendingRecommendations(data);

  return {
    bloodPressureMm: current?.bloodPressureMm.toString() ?? '',
    bloodPressureHg: current?.bloodPressureHg.toString() ?? '',
    particularSickness: previous?.particularSickness ?? [],
    allergies: previous?.allergies ?? [],
    occlusi: previous?.occlusi ?? '',
    torusPalatinus: previous?.torusPalatinus ?? '',
    torusMandibularis: previous?.torusMandibularis ?? '',
    palatum: previous?.palatum ?? '',
    hasDiastema: previous ? !!previous.diastema : undefined,
    hasAnomaly: previous ? !!previous.anomalous : undefined,
    diastema: previous?.diastema ?? '',
    anomalous: previous?.anomalous ?? '',
    othersNotListed: previous?.othersNotListed ?? '',
    medicalServices:
      current?.medicalServices.map((s) => ({
        ...s,
        toothNumber: s.toothNumber ?? 0,
        recommended: recommendations.some(
          (prior) =>
            prior.toothNumber === s.toothNumber &&
            prior.treatmentId === s.treatmentId &&
            prior.toothConditionId === s.toothConditionId &&
            prior.note === (s.note ?? ''),
        ),
        note: s.note ?? '',
        unapprovedReason: s.unapprovedReason ?? '',
      })) ?? recommendations,
    cosmeticServices:
      current?.cosmeticServices.map((s, i) => ({
        rowId: `saved-${i}`,
        ...s,
        maxilla: !!s.maxilla,
        mandible: !!s.mandible,
        condition: s.condition ?? '',
        unapprovedReason: s.unapprovedReason ?? '',
      })) ?? [],
  };
}

export const archLabel = ({
  maxilla,
  mandible,
}: Pick<ArchPlan, 'maxilla' | 'mandible'>) =>
  [maxilla && 'Maxilla', mandible && 'Mandible'].filter(Boolean).join(' & ');

export function describeService(
  service: ToothPlan | ArchPlan,
  data: CheckupData,
) {
  const name =
    data.treatments.find((t) => t.id === service.treatmentId)?.name ??
    data.current?.medicalServices.find(
      (t) => t.treatmentId === service.treatmentId,
    )?.name ??
    data.current?.cosmeticServices.find(
      (t) => t.treatmentId === service.treatmentId,
    )?.name;

  const detail =
    'toothNumber' in service
      ? [
          `Tooth ${service.toothNumber}`,
          data.conditions.find((c) => c.id === service.toothConditionId)?.name,
          service.note,
        ]
      : [archLabel(service), service.condition];

  return { name, detail: detail.filter(Boolean).join(' · ') };
}

export const toothNames = [
  'Central incisor',
  'Lateral incisor',
  'Canine',
  '1st premolar',
  '2nd premolar',
  '1st molar',
  '2nd molar',
  '3rd molar',
];
