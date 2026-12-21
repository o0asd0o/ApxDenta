import React from 'react';

type Props = {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
};

const FilterSection: React.FC<Props> = ({ icon, title, children }) => (
  <div>
    <div className="mb-3 flex items-center gap-1.5 text-[13px] font-semibold uppercase text-gray-600">
      {icon}
      <span>{title}</span>
    </div>
    {children}
  </div>
);

export default FilterSection;
