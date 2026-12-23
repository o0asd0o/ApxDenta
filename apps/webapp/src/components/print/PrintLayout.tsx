import type React from 'react';

import { ApxDentaIcon } from '@/components/ApxDentaIcon';

type Props = React.PropsWithChildren<{
  title: string;
  clinic?: string;
  clinicAddress?: string | null;
  patient: string;
  address?: string | null;
  badge: React.ReactNode;
  details: React.ReactNode;
}>;

const PrintLayout: React.FC<Props> = ({
  title,
  clinic,
  clinicAddress,
  patient,
  address,
  badge,
  details,
  children,
}) => (
  <main>
    <header>
      <div className="brand-block">
        <ApxDentaIcon className="brand-icon" />
        <div>
          <div className="brand">{clinic || 'ApxDenta'}</div>
          {clinicAddress && <p className="clinic-address">{clinicAddress}</p>}
        </div>
      </div>
      <div className="title-block">
        <h1>{title}</h1>
        {badge}
      </div>
    </header>
    <section className="meta">
      <div>
        <h2>Patient</h2>
        <strong>{patient}</strong>
        {address && <p>{address}</p>}
      </div>
      <div>{details}</div>
    </section>
    {children}
  </main>
);

export default PrintLayout;
