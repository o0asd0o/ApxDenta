import { Input } from '@repo/ui/components';
import { X } from 'lucide-react';
import React from 'react';

import type { Patient } from '../../components/types';
import HighlightedPatientName from './HighlightedPatientName';
import PatientAvatar from './PatientAvatar';
import {
  MAX_PATIENT_SUGGESTIONS,
  type PatientSuggestion,
  getPatientNameMatch,
} from './patientNameMatch';

type Props = {
  patients: Patient[];
  value?: string;
  selectedPatientId?: string;
  onNameChange: (name: string) => void;
  onPatientSelect: (patient: Patient) => void;
  onPatientClear: () => void;
  placeholder?: string;
  ref?: React.Ref<HTMLDivElement>;
};

const PatientNameInput: React.FC<Props> = ({
  patients,
  value = '',
  selectedPatientId,
  onNameChange,
  onPatientSelect,
  onPatientClear,
  placeholder = 'Search or enter patient name',
  ref,
  ...props
}) => {
  const [focused, setFocused] = React.useState(false);

  const selectedPatient = patients.find(
    (patient) => patient.id === selectedPatientId,
  );

  const searchValue = value.trim().toLowerCase();

  const suggestions = React.useMemo(() => {
    if (!searchValue || selectedPatient) return [];

    return patients
      .map((patient) => getPatientNameMatch(patient, searchValue))
      .filter((suggestion): suggestion is PatientSuggestion => !!suggestion)
      .sort((first, second) => {
        if (first.score !== second.score) return first.score - second.score;

        return first.patient.name.localeCompare(second.patient.name);
      })
      .slice(0, MAX_PATIENT_SUGGESTIONS);
  }, [patients, searchValue, selectedPatient]);

  const showSuggestions = focused && suggestions.length > 0;

  return (
    <div ref={ref} className="relative" {...props}>
      {selectedPatient ? (
        <div className="flex min-h-10 w-full items-center justify-between gap-3 rounded-sm border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900">
          <div className="flex min-w-0 items-center gap-3">
            <PatientAvatar patient={selectedPatient} />
            <span className="truncate font-medium">{selectedPatient.name}</span>
          </div>
          <button
            type="button"
            className="flex size-6 shrink-0 items-center justify-center rounded-sm text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            onClick={onPatientClear}
            aria-label="Remove selected patient"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <>
          <Input
            value={value}
            placeholder={placeholder}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onChange={(event) => onNameChange(event.target.value)}
          />
          {showSuggestions && (
            <div className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-md border border-gray-200 bg-white py-1 shadow-lg">
              {suggestions.map(({ patient, matchIndices }) => (
                <button
                  key={patient.id}
                  type="button"
                  className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-gray-700 transition hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => onPatientSelect(patient)}
                >
                  <PatientAvatar patient={patient} />
                  <HighlightedPatientName
                    name={patient.name}
                    matchIndices={matchIndices}
                  />
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

PatientNameInput.displayName = 'PatientNameInput';

export default PatientNameInput;
