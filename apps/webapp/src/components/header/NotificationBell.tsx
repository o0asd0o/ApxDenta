import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { Bell } from 'lucide-react';
import type React from 'react';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTRPC } from '@/lib/trpc';
import { cn } from '@/lib/utils';

import NotificationList from './NotificationList';

type Props = {
  open: boolean;
  setOpen: (value: boolean) => void;
  compact: boolean;
};

const NotificationBell: React.FC<Props> = ({ open, setOpen, compact }) => {
  const mobile = useIsMobile();
  const trpc = useTRPC();

  const { data } = useQuery(
    trpc.notifications.getUnreadCount.queryOptions(undefined, {
      refetchInterval: 60000,
      refetchOnWindowFocus: 'always',
    }),
  );

  const count = data?.data ?? 0;

  const trigger = (
    <Button
      type="button"
      variant="ghost"
      aria-label={count ? `Notifications, ${count} unread` : 'Notifications'}
      className={cn(
        'relative size-11 rounded-full p-0 transition-[width,height] duration-200 motion-reduce:transition-none',
        compact && 'md:size-9',
      )}
    >
      <Bell className="size-5" aria-hidden />
      {count > 0 && (
        <span className="absolute top-0 right-0 min-w-4 rounded-full bg-primary-600 px-1 text-[10px] font-semibold leading-4 text-white">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Button>
  );

  const body = open && (
    <NotificationList onClose={() => setOpen(false)} count={count} />
  );

  if (mobile)
    return (
      <DialogDrawer
        open={open}
        setOpen={setOpen}
        trigger={trigger}
        title="Notifications"
      >
        {body}
      </DialogDrawer>
    );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align="end" className="w-96 rounded-xl p-0 shadow-lg">
        <h2 className="px-4 pt-4 text-base font-semibold">Notifications</h2>
        {body}
      </PopoverContent>
    </Popover>
  );
};

export default NotificationBell;
