import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  SidebarMenuButton,
} from '@repo/ui/components';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import {
  ChevronDown,
  CreditCardIcon,
  LogOutIcon,
  UserCircleIcon,
} from 'lucide-react';
import type React from 'react';

import { useViewer } from '@/hooks/use-viewer';
import { signOut, useSession } from '@/lib/auth-client';
import { cn } from '@/lib/utils';

type Props = {
  compact?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export const UserMenu: React.FC<Props> = ({
  compact = false,
  onOpenChange,
}) => {
  const { data: session, refetch } = useSession();
  const viewer = useViewer();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const nameParts = session?.user.name?.split(' ') ?? [];
  const initials = `${nameParts[0]?.at(0) ?? ''}${nameParts[1]?.at(0) ?? ''}`;

  const handleSignOut = async () => {
    await signOut({
      fetchOptions: {
        onSuccess: async () => {
          await refetch();
          queryClient.clear();
          setTimeout(() => navigate({ to: '/login' }), 100);
        },
      },
    });
  };

  return (
    <DropdownMenu onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton
          size={compact ? 'default' : 'lg'}
          className={cn(
            'data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground w-fit! transition-[height,padding] duration-200 ease-[cubic-bezier(.86,.33,.58,1)] motion-reduce:transition-none',
            compact && 'h-9! px-2',
          )}
        >
          <Avatar
            className={cn(
              'rounded-lg grayscale transition-[width,height] duration-200 ease-[cubic-bezier(.86,.33,.58,1)] motion-reduce:transition-none',
              compact ? 'size-7' : 'size-8',
            )}
          >
            <AvatarImage
              src={session?.user.image as string}
              alt={session?.user.name}
            />
            <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
          </Avatar>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">
              {session?.user.name as string}
            </span>
            <span
              className={cn(
                'truncate text-xs text-muted-foreground',
                compact && 'hidden',
              )}
            >
              {session?.user.email || 'N/A'}
            </span>
          </div>
          <ChevronDown
            aria-hidden="true"
            className="ml-auto size-4! text-muted-foreground"
          />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
        side="bottom"
        align="end"
        sideOffset={4}
      >
        <DropdownMenuLabel className="p-0 font-normal">
          <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
            <Avatar className="h-8 w-8 rounded-lg">
              <AvatarImage
                src={session?.user.image as string}
                alt={session?.user.name}
              />
              <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">
                {session?.user.name || 'Unknown'}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {session?.user.email || 'N/A'}
              </span>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {viewer?.staffId && (
            <DropdownMenuItem
              onSelect={() => void navigate({ to: '/my-profile' })}
            >
              <UserCircleIcon />
              My Profile &amp; Schedule
            </DropdownMenuItem>
          )}
          {viewer?.permissions.finance && (
            <DropdownMenuItem onSelect={() => void navigate({ to: '/sales' })}>
              <CreditCardIcon />
              Billing
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>

        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>
          <LogOutIcon />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserMenu;
