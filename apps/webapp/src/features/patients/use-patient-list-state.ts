import { parseAsStringLiteral, useQueryState } from 'nuqs';

import type { PatientScope } from './__types';

const scopes = ['mine', 'all'] as const;

export function usePatientListState(isDoctor: boolean) {
  const [tab, setTab] = useQueryState('tab', { defaultValue: 'active' });

  const [param, setScope] = useQueryState(
    'scope',
    parseAsStringLiteral(scopes),
  );

  const scope: PatientScope = isDoctor ? (param ?? 'mine') : 'all';

  return { tab, setTab, scope, setScope };
}
