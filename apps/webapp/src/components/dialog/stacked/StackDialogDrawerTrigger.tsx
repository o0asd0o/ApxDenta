import {
  Button,
  SheetTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@repo/ui/components';
import React from 'react';

import { cn } from '@/lib/utils';

type Props = {
  className?: string;
  actionText?: React.ReactNode;
  disabledTooltip?: string;
  mobileIcon?: React.JSX.Element;
};

const StackDialogDrawerTrigger: React.FC<Props> = ({
  className,
  actionText,
  disabledTooltip,
  mobileIcon,
}) => {
  return (
    <>
      {disabledTooltip && (
        <Tooltip>
          <TooltipTrigger>
            <SheetTrigger asChild>
              <Button
                variant="primary"
                disabled
                className={cn(className, 'cursor-not-allowed')}
              >
                <span className="hidden sm:inline">{actionText || 'Open'}</span>
                <span className="sm:hidden inline">{mobileIcon}</span>
              </Button>
            </SheetTrigger>
          </TooltipTrigger>
          <TooltipContent
            side="top"
            align="center"
            className="bg-red-500 text-shadow-gray-800 [&>span>svg]:bg-red-500 [&>span>svg]:fill-red-500"
          >
            {disabledTooltip}
          </TooltipContent>
        </Tooltip>
      )}
      {!disabledTooltip && typeof actionText !== 'undefined' && (
        <SheetTrigger asChild>
          <Button variant="primary" className={className}>
            <span className="hidden sm:inline">{actionText || 'Open'}</span>
            <span className="sm:hidden inline">{mobileIcon}</span>
          </Button>
        </SheetTrigger>
      )}
    </>
  );
};

export default StackDialogDrawerTrigger;
