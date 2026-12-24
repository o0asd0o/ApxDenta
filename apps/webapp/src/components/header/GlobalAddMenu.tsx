import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@repo/ui/components';
import { Plus } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type React from 'react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

import type { GlobalAddAction, GlobalAddGroup } from './global-actions';

type Props = {
  groups: readonly GlobalAddGroup[];
  variant: 'desktop' | 'mobile';
  compact?: boolean;
  onSelectAction: (action: GlobalAddAction) => void;
  onOpenChange?: (open: boolean) => void;
};

const GlobalAddMenu: React.FC<Props> = ({
  groups,
  variant,
  compact = false,
  onSelectAction,
  onOpenChange,
}) => {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };

  const handleSelect = (action: GlobalAddAction) => {
    handleOpenChange(false);
    onSelectAction(action);
  };

  let runningIndex = 0;

  return (
    <DropdownMenu open={open} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild>
        {variant === 'mobile' ? (
          <Button
            type="button"
            variant="ghost"
            aria-label="Quick add"
            data-slot="global-add-trigger-mobile"
            className="size-11 p-0 rounded-full flex md:hidden items-center justify-center hover:bg-transparent active:scale-95 transition-transform duration-150 motion-reduce:transition-none"
          >
            <span className="size-8.5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-xs">
              <motion.span
                className="flex items-center justify-center"
                animate={{ rotate: open ? 45 : 0 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 420, damping: 28 }
                }
              >
                <Plus className="size-4.5" aria-hidden="true" />
              </motion.span>
            </span>
          </Button>
        ) : (
          <Button
            type="button"
            aria-label="Quick add"
            data-slot="global-add-trigger-desktop"
            className={cn(
              'px-2 rounded-full shrink-0 active:scale-95 transition-[width,height,transform] duration-200 ease-[cubic-bezier(.86,.33,.58,1)] motion-reduce:transition-none',
              compact ? 'size-9!' : 'size-10!',
            )}
          >
            <motion.span
              className="flex items-center justify-center"
              animate={{ rotate: open ? 45 : 0 }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 420, damping: 28 }
              }
            >
              <Plus aria-hidden="true" />
            </motion.span>
          </Button>
        )}
      </DropdownMenuTrigger>

      <AnimatePresence>
        {open && (
          <DropdownMenuContent
            key="global-add-content"
            forceMount
            asChild
            side="bottom"
            align="end"
            sideOffset={8}
            collisionPadding={12}
            className="w-[min(calc(100vw-1.5rem),31rem)] max-h-[min(80dvh,640px)] overflow-y-auto rounded-2xl border border-border/80 bg-background p-2 shadow-xl shadow-slate-900/10 data-[state=open]:animate-none data-[state=closed]:animate-none"
          >
            <motion.div
              data-slot="global-add-menu"
              initial={
                reduceMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: -8, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -6, scale: 0.97 }
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 0.18, ease: [0.16, 1, 0.3, 1] }
              }
              style={{ transformOrigin: 'top right' }}
            >
              {groups.map((group, groupIndex) => (
                <div key={group.id}>
                  {groupIndex > 0 && (
                    <DropdownMenuSeparator className="my-1.5" />
                  )}
                  <DropdownMenuLabel className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    {group.label}
                  </DropdownMenuLabel>
                  <DropdownMenuGroup className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const delay = Math.min(runningIndex * 0.016, 0.18);
                      runningIndex += 1;

                      return (
                        <motion.div
                          key={item.id}
                          initial={
                            reduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : {
                                  duration: 0.18,
                                  delay,
                                  ease: [0.16, 1, 0.3, 1],
                                }
                          }
                        >
                          <DropdownMenuItem
                            onSelect={() => handleSelect(item)}
                            className="group flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 cursor-pointer focus:bg-primary/6 focus:text-foreground transition-colors"
                          >
                            <span className="flex size-8.5 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground group-hover:bg-primary/12 group-hover:text-primary group-focus:bg-primary/12 group-focus:text-primary transition-colors">
                              <Icon className="size-4" aria-hidden="true" />
                            </span>
                            <span className="flex min-w-0 flex-col">
                              <span className="truncate text-sm font-medium text-foreground">
                                {item.label}
                              </span>
                              <span className="truncate text-xs text-muted-foreground">
                                {item.description}
                              </span>
                            </span>
                          </DropdownMenuItem>
                        </motion.div>
                      );
                    })}
                  </DropdownMenuGroup>
                </div>
              ))}
            </motion.div>
          </DropdownMenuContent>
        )}
      </AnimatePresence>
    </DropdownMenu>
  );
};

export default GlobalAddMenu;
