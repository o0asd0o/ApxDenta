import React from 'react';

import { PeripheralActionsContext } from './context';
import type { PeripheralActionMode } from './modes';

type Props = {
  children?: React.ReactNode;
};

type PeripheralActionState = {
  open: boolean;
  mode?: PeripheralActionMode;
  productId?: string;
  unitId?: string;
  peripheralSetId?: string;
  currentItemIds: string[];
  callback?: () => void;
  viewTargetId?: string;
};

const initialState: PeripheralActionState = {
  open: false,
  currentItemIds: [],
};

export const PeripheralActionsProvider: React.FC<Props> = ({ children }) => {
  const [state, setState] = React.useState<PeripheralActionState>(initialState);

  const onHide = () => {
    setState(initialState);
  };

  const setOpen = (open: boolean) => {
    setState((prev) => ({ ...prev, open }));
  };

  const onShowUpdateProduct = (params: { productId: string }) => {
    setState({
      open: true,
      mode: 'update-product',
      productId: params.productId,
      currentItemIds: [],
    });
  };

  const onShowUpdateSet = (params: { peripheralSetId: string }) => {
    setState({
      open: true,
      mode: 'update-set',
      peripheralSetId: params.peripheralSetId,
      currentItemIds: [],
    });
  };

  const onShowArchiveProduct = (
    params: { productId: string },
    callback?: () => void,
  ) => {
    setState({
      open: true,
      mode: 'archive-product',
      productId: params.productId,
      currentItemIds: [],
      callback,
    });
  };

  const onShowArchiveUnit = (
    params: {
      unitId: string;
      productId?: string;
      peripheralSetId?: string;
    },
    callback?: () => void,
  ) => {
    setState({
      open: true,
      mode: 'archive-unit',
      unitId: params.unitId,
      productId: params.productId,
      peripheralSetId: params.peripheralSetId,
      currentItemIds: [],
      callback,
    });
  };

  const onShowArchiveSet = (
    params: { peripheralSetId: string },
    callback?: () => void,
  ) => {
    setState({
      open: true,
      mode: 'archive-set',
      peripheralSetId: params.peripheralSetId,
      currentItemIds: [],
      callback,
    });
  };

  const onShowArchiveMultipleProducts = (
    productIds: string[],
    callback?: () => void,
  ) => {
    setState({
      open: true,
      mode: 'multi-archive-product',
      currentItemIds: productIds,
      callback,
    });
  };

  const onShowArchiveMultipleSets = (
    peripheralSetIds: string[],
    callback?: () => void,
  ) => {
    setState({
      open: true,
      mode: 'multi-archive-set',
      currentItemIds: peripheralSetIds,
      callback,
    });
  };

  const onShowViewProduct = (params: { productId: string }) => {
    setState({
      open: true,
      mode: 'view-product',
      productId: params.productId,
      viewTargetId: params.productId,
      currentItemIds: [],
    });
  };

  return (
    <PeripheralActionsContext.Provider
      value={{
        ...state,
        onHide,
        setOpen,
        onShowUpdateProduct,
        onShowUpdateSet,
        onShowArchiveProduct,
        onShowArchiveUnit,
        onShowArchiveSet,
        onShowArchiveMultipleProducts,
        onShowArchiveMultipleSets,
        onShowViewProduct,
      }}
    >
      {children as React.JSX.Element}
    </PeripheralActionsContext.Provider>
  );
};

export default PeripheralActionsProvider;
