import type React from 'react';
import { createContext, useContextSelector } from 'use-context-selector';

import {
  type PeripheralActionMode,
  isPeripheralArchiveMode,
  isPeripheralMultiArchiveMode,
  isPeripheralUpdateMode,
  isPeripheralViewMode,
} from './modes';

type PeripheralActionContextValue = {
  open: boolean;
  mode?: PeripheralActionMode;
  productId?: string;
  unitId?: string;
  peripheralSetId?: string;
  currentItemIds: string[];
  callback?: () => void;
  viewTargetId?: string;
  onHide: () => void;
  setOpen: (open: boolean) => void;
  onShowUpdateProduct: (params: { productId: string }) => void;
  onShowUpdateSet: (params: { peripheralSetId: string }) => void;
  onShowArchiveProduct: (
    params: { productId: string },
    callback?: () => void,
  ) => void;
  onShowArchiveUnit: (
    params: {
      unitId: string;
      productId?: string;
      peripheralSetId?: string;
    },
    callback?: () => void,
  ) => void;
  onShowArchiveSet: (
    params: { peripheralSetId: string },
    callback?: () => void,
  ) => void;
  onShowArchiveMultipleProducts: (
    productIds: string[],
    callback?: () => void,
  ) => void;
  onShowArchiveMultipleSets: (
    peripheralSetIds: string[],
    callback?: () => void,
  ) => void;
  onShowViewProduct: (params: { productId: string }) => void;
};

export const PeripheralActionsContext =
  createContext<PeripheralActionContextValue | null>(null);

const usePeripheralActionsSelector = <T,>(
  selector: (state: PeripheralActionContextValue | null) => T,
) => {
  return useContextSelector(PeripheralActionsContext, selector);
};

export const usePeripheralActionMode = () => {
  return usePeripheralActionsSelector((state) => state?.mode);
};

export const usePeripheralCurrentItemIds = () => {
  return usePeripheralActionsSelector((state) => state?.currentItemIds ?? []);
};

export const useUpdatePeripheralVisibility = () => {
  return usePeripheralActionsSelector(
    (state) =>
      [
        Boolean(state?.open && isPeripheralUpdateMode(state.mode)),
        state?.setOpen as React.Dispatch<React.SetStateAction<boolean>>,
        {
          productId: state?.productId,
          peripheralSetId: state?.peripheralSetId,
        },
        state?.mode,
      ] as const,
  );
};

export const useArchivePeripheralVisibility = () => {
  return usePeripheralActionsSelector(
    (state) =>
      [
        Boolean(state?.open && isPeripheralArchiveMode(state.mode)),
        state?.setOpen as React.Dispatch<React.SetStateAction<boolean>>,
        {
          productId: state?.productId,
          unitId: state?.unitId,
          peripheralSetId: state?.peripheralSetId,
        },
        state?.callback,
        state?.mode,
      ] as const,
  );
};

export const useMultiArchivePeripheralVisibility = () => {
  return usePeripheralActionsSelector(
    (state) =>
      [
        Boolean(state?.open && isPeripheralMultiArchiveMode(state.mode)),
        state?.setOpen as React.Dispatch<React.SetStateAction<boolean>>,
        state?.currentItemIds ?? [],
        state?.callback,
        state?.mode,
      ] as const,
  );
};

export const usePeripheralViewSheetVisibility = () => {
  return usePeripheralActionsSelector(
    (state) =>
      [
        Boolean(state?.open && isPeripheralViewMode(state.mode)),
        state?.setOpen as React.Dispatch<React.SetStateAction<boolean>>,
        state?.viewTargetId,
      ] as const,
  );
};

export const usePeripheralEntityIds = () => {
  return usePeripheralActionsSelector(
    (state) =>
      ({
        productId: state?.productId,
        unitId: state?.unitId,
        peripheralSetId: state?.peripheralSetId,
        viewTargetId: state?.viewTargetId,
      }) as const,
  );
};

export const useHidePeripheralAction = () => {
  return usePeripheralActionsSelector((state) => state?.onHide as () => void);
};

export const useShowUpdateProductAction = () => {
  return usePeripheralActionsSelector(
    (state) =>
      state?.onShowUpdateProduct as (params: { productId: string }) => void,
  );
};

export const useShowUpdateSetAction = () => {
  return usePeripheralActionsSelector(
    (state) =>
      state?.onShowUpdateSet as (params: { peripheralSetId: string }) => void,
  );
};

export const useShowArchiveProductAction = () => {
  return usePeripheralActionsSelector(
    (state) =>
      state?.onShowArchiveProduct as (
        params: { productId: string },
        callback?: () => void,
      ) => void,
  );
};

export const useShowArchiveUnitAction = () => {
  return usePeripheralActionsSelector(
    (state) =>
      state?.onShowArchiveUnit as (
        params: {
          unitId: string;
          productId?: string;
          peripheralSetId?: string;
        },
        callback?: () => void,
      ) => void,
  );
};

export const useShowArchiveSetAction = () => {
  return usePeripheralActionsSelector(
    (state) =>
      state?.onShowArchiveSet as (
        params: { peripheralSetId: string },
        callback?: () => void,
      ) => void,
  );
};

export const useShowArchiveMultipleProductsAction = () => {
  return usePeripheralActionsSelector(
    (state) =>
      state?.onShowArchiveMultipleProducts as (
        productIds: string[],
        callback?: () => void,
      ) => void,
  );
};

export const useShowArchiveMultipleSetsAction = () => {
  return usePeripheralActionsSelector(
    (state) =>
      state?.onShowArchiveMultipleSets as (
        peripheralSetIds: string[],
        callback?: () => void,
      ) => void,
  );
};

export const useShowViewProductAction = () => {
  return usePeripheralActionsSelector(
    (state) =>
      state?.onShowViewProduct as (params: { productId: string }) => void,
  );
};
