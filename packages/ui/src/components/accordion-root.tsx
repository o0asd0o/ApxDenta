'use client';

import * as AccordionPrimitive from '@radix-ui/react-accordion';
import * as React from 'react';

type Props = React.ComponentProps<typeof AccordionPrimitive.Root>;

export const Accordion: React.FC<Props> = (props) => {
  return <AccordionPrimitive.Root data-slot="accordion" {...props} />;
};
