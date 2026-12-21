import type { Patient } from '../../components/types';

export const MAX_PATIENT_SUGGESTIONS = 3;

export type PatientSuggestion = {
  patient: Patient;
  matchIndices: Set<number>;
  score: number;
};

export const getPatientNameMatch = (
  patient: Patient,
  searchValue: string,
): PatientSuggestion | null => {
  const normalizedName = patient.name.toLowerCase();
  const normalizedSearch = searchValue.toLowerCase();
  const exactMatchIndex = normalizedName.indexOf(normalizedSearch);

  if (exactMatchIndex >= 0) {
    const exactMatchIndices =
      normalizedSearch.length === 1
        ? Array.from(normalizedName)
            .map((character, index) =>
              character === normalizedSearch ? index : null,
            )
            .filter((index): index is number => index !== null)
        : Array.from(
            { length: normalizedSearch.length },
            (_, index) => exactMatchIndex + index,
          );

    return {
      patient,
      matchIndices: new Set(exactMatchIndices),
      score: exactMatchIndex,
    };
  }

  const matchIndices: number[] = [];
  let searchIndex = 0;

  for (let nameIndex = 0; nameIndex < normalizedName.length; nameIndex += 1) {
    if (normalizedName[nameIndex] !== normalizedSearch[searchIndex]) continue;

    matchIndices.push(nameIndex);
    searchIndex += 1;

    if (searchIndex === normalizedSearch.length) {
      const matchSpan = matchIndices[matchIndices.length - 1] - matchIndices[0];

      return {
        patient,
        matchIndices: new Set(matchIndices),
        score: normalizedName.length + matchIndices[0] + matchSpan / 100,
      };
    }
  }

  return null;
};
