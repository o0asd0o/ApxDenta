import React from 'react';

type Props = {
  loadingPatient: boolean;
  patientName?: string;
  onCancel: () => void;
};

const ReservationsPatientBanner: React.FC<Props> = ({
  loadingPatient,
  patientName,
  onCancel,
}) => (
  <div className="flex items-center justify-between gap-2 rounded-md bg-primary/5 px-4 py-2 text-sm">
    <span>
      {loadingPatient ? (
        'Loading patient…'
      ) : patientName ? (
        <>
          Choose a time for <strong>{patientName}</strong>
        </>
      ) : (
        'Patient unavailable'
      )}
    </span>
    <button type="button" className="text-primary" onClick={onCancel}>
      Cancel
    </button>
  </div>
);

export default ReservationsPatientBanner;
