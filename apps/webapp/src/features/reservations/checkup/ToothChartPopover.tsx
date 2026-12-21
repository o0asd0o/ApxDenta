import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@repo/ui/components';
import React from 'react';

import { chart } from '@/components/odontogram/teeth';

type Props = {
  mobile: boolean;
  number: number;
  x: number;
  open: boolean;
  trigger: React.ReactNode;
  editor: React.ReactNode;
  onOpenChange: (open: boolean) => void;
};

const ToothChartPopover: React.FC<Props> = ({
  mobile,
  number,
  x,
  open,
  trigger,
  editor,
  onOpenChange,
}) => {
  const Root = mobile ? Dialog : Popover;
  const Trigger = mobile ? DialogTrigger : PopoverTrigger;

  return (
    <Root modal open={open} onOpenChange={onOpenChange}>
      <Trigger asChild>{trigger}</Trigger>
      {mobile ? (
        <DialogContent
          className="max-h-[90dvh] max-w-[min(22rem,calc(100vw-2rem))] overflow-y-auto p-4 [&>button]:top-2"
          aria-describedby={undefined}
        >
          <DialogTitle className="sr-only">Edit tooth {number}</DialogTitle>
          {editor}
        </DialogContent>
      ) : (
        <PopoverContent
          side={x < chart.width / 2 ? 'right' : 'left'}
          collisionPadding={{
            top: 18,
            bottom: 110,
            left: 14,
            right: 14,
          }}
          className="w-60 max-h-[calc(100dvh-135px)] overflow-y-auto max-w-[calc(100vw-32px)] rounded-xl bg-white p-3 shadow-[0_6px_18px_rgb(15_23_42/0.15),0_0_0_100vmax_rgb(15_23_42/0.08)]"
        >
          {editor}
        </PopoverContent>
      )}
    </Root>
  );
};

export { ToothChartPopover };

export default ToothChartPopover;
