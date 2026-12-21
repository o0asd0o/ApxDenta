import React from 'react';
import { createContext, useContextSelector } from 'use-context-selector';

const context = createContext<{
  currentIndex: number;
  setCurrentIndex: React.Dispatch<React.SetStateAction<number>>;
  stackCount: number;
  setStackCount?: React.Dispatch<React.SetStateAction<number>>;
}>({ currentIndex: 0, setCurrentIndex: () => {}, stackCount: 0 });

type Props = {
  children?: React.JSX.Element;
  stackCount: number;
};

const StackProvider: React.FC<Props> = ({ children, stackCount }) => {
  const [currentIndex, setCurrentIndex] = React.useState(0);

  return (
    <context.Provider value={{ currentIndex, setCurrentIndex, stackCount }}>
      {children}
    </context.Provider>
  );
};

export const useCurrentIndex = () => {
  return useContextSelector(context, (v) => v.currentIndex);
};

export const useCurrentIndexAction = (
  action: 'increment' | 'decrement' | 'set',
  max?: number,
) => {
  const setCurrentIndex = useContextSelector(context, (v) => v.setCurrentIndex);

  return (value?: number) => {
    setCurrentIndex((prev) => {
      if (action === 'set' && value !== undefined) return value;

      return action === 'increment'
        ? Math.min(max || 10, prev + 1)
        : Math.max(0, prev - 1);
    });
  };
};

export default StackProvider;
