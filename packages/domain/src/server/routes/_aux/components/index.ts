import { requirePermission, router } from '@/server/trpc';

import * as createComponent from './handlers/create-component';
import * as getAllComponents from './handlers/get-all-components';
import * as updateComponent from './handlers/update-component';

const treatmentsManageProcedure = requirePermission('treatmentsManage');

const components = router({
  createComponent: treatmentsManageProcedure
    .input(createComponent.inputSchema)
    .mutation(createComponent.handler),
  getAllComponents: treatmentsManageProcedure
    .input(getAllComponents.inputSchema)
    .query(getAllComponents.handler),
  updateComponent: treatmentsManageProcedure
    .input(updateComponent.inputSchema)
    .mutation(updateComponent.handler),
});

export default components;
