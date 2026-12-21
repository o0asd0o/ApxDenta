import type React from 'react';

import { PatientActionsProvider } from '../__common/context/PatientActionsProvider';
import UpdatePatient from '../update/UpdatePatient';
import ViewPatient from './ViewPatient';

const ViewPatientPage: React.FC = () => {
  return (
    <PatientActionsProvider>
      <UpdatePatient />
      <ViewPatient />
    </PatientActionsProvider>
  );
};

export default ViewPatientPage;
