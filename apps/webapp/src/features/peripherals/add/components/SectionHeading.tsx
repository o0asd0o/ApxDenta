import React from 'react';

type Props = {
  children: React.ReactNode;
};

export const SectionHeading: React.FC<Props> = ({ children }) => {
  return (
    <h2 className="text-base font-semibold text-foreground">{children}</h2>
  );
};

export default SectionHeading;
