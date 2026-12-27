import type React from 'react';

import type { Visit } from './__helpers';

type Props = {
  treatments: { name: string; id: string }[];
  visit?: Visit;
  value: string;
  onChange: (value: string) => void;
};

const TreatmentChoice: React.FC<Props> = ({
  treatments,
  visit,
  value,
  onChange,
}) => {
  const name = treatments.find((t) => t.id === value)?.name;

  if (visit)
    return (
      <div>
        <p>Treatment · fixed for this visit</p>
        <strong>{visit.treatment}</strong>
      </div>
    );

  return (
    <>
      <label>
        Treatment
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">Choose a treatment</option>
          {treatments.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </label>
      {name && name.length > 26 && <p className="lg:hidden">{name}</p>}
    </>
  );
};

export default TreatmentChoice;
