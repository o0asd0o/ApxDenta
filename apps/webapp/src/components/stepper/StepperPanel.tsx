import { AnimatePresence, useReducedMotion } from 'motion/react';
import * as motion from 'motion/react-client';
import type React from 'react';

type Props = {
  stepId: string | number;
  children: React.ReactNode;
  className?: string;
};

const StepperPanel: React.FC<Props> = ({ stepId, children, className }) => {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return (
      <div key={stepId} className={className}>
        {children}
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={stepId}
        className={className}
        initial={{ y: 5, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -5, opacity: 0 }}
        transition={{ duration: 0.1 }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

export default StepperPanel;
