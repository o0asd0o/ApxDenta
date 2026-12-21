import type React from 'react';

import { TreatmentActionsProvider } from '../__common/context/TreatmentActionsProvider';
import ViewTreatmentContent from './ViewTreatmentContent';

const ViewTreatment: React.FC = () => {
  return (
    <TreatmentActionsProvider>
      <ViewTreatmentContent />
    </TreatmentActionsProvider>
  );
};

export default ViewTreatment;
