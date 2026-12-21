import type { AppRouter } from '@repo/domain/server';
import type { inferRouterOutputs } from '@trpc/server';

type Outputs = inferRouterOutputs<AppRouter>['peripherals'];

export type PeripheralSetList = Outputs['getManagedPeripheralSets'];

export type PeripheralSetColumnType = PeripheralSetList['data'][number];

export type PeripheralSetDetail = Outputs['getManagedPeripheralSet']['data'];

export type SetUnit = Outputs['getAssignablePeripheralUnits']['data'][number];
