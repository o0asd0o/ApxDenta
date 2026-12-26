import { parseAsStringLiteral, useQueryState } from 'nuqs';
import React from 'react';

import {
  List,
  ListItem,
  Root,
  TabContent,
} from '@/components/tabs/NavigationTabs';
import { useViewer } from '@/hooks/use-viewer';

import { getTreatmentCapabilities } from './__helpers';
import type { TreatmentScope } from './__types';
import Treatments from './Treatments';

const scopes = ['assigned', 'all'] as const;

const TreatmentList: React.FC = () => {
  const viewer = useViewer();

  const { canManage, canViewPricing, isDoctor } =
    getTreatmentCapabilities(viewer);

  const [tab, setTab] = useQueryState('tab', { defaultValue: 'active' });

  const [scopeParam, setScopeParam] = useQueryState(
    'scope',
    parseAsStringLiteral(scopes),
  );

  const scope: TreatmentScope = isDoctor ? (scopeParam ?? 'assigned') : 'all';

  return (
    <div className="flex flex-1 flex-col">
      <Root defaultValue={tab} onChangeTab={(t) => void setTab(t)}>
        <List>
          <ListItem value="active">Active Treatments</ListItem>
          <ListItem value="inactive">Inactive Treatments</ListItem>
        </List>
        <TabContent value="active" className="py-5 gap-5 flex flex-col flex-1">
          <Treatments
            status="ACTIVE"
            scope={scope}
            showScopeToggle={isDoctor}
            onChangeScope={(nextScope) => void setScopeParam(nextScope)}
            canManage={canManage}
            canViewPricing={canViewPricing}
          />
        </TabContent>
        <TabContent
          value="inactive"
          className="py-5 gap-5 flex flex-col flex-1"
        >
          <Treatments
            status="INACTIVE"
            scope={scope}
            showScopeToggle={isDoctor}
            onChangeScope={(nextScope) => void setScopeParam(nextScope)}
            canManage={canManage}
            canViewPricing={canViewPricing}
          />
        </TabContent>
      </Root>
    </div>
  );
};

export default TreatmentList;
