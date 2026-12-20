import { PatientActionsProvider } from '../__common/context/PatientActionsProvider';
import UpdatePatient from '../update/UpdatePatient';
import ViewPatient from './ViewPatient';

export default function ViewPatientPage() {
  return (
    <PatientActionsProvider>
      <UpdatePatient />
      <ViewPatient />
    </PatientActionsProvider>
  );
}
