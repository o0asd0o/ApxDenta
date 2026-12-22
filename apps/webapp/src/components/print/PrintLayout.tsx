import { Cross, UserRound } from 'lucide-react';
import type React from 'react';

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
      <div>
        <div className="brand">
          <Cross /> {clinic || 'Apx Denta'}
        </div>
        {clinicAddress && <p>{clinicAddress}</p>}
        <h1>{title}</h1>
      </div>
      {badge}
    </header>
    <section className="meta">
      <div>
        <h2>
          <UserRound /> Patient
        </h2>
        <strong>{patient}</strong>
        {address && <p>{address}</p>}
      </div>
      <div>{details}</div>
    </section>
    {children}
  </main>
);

export default PrintLayout;
