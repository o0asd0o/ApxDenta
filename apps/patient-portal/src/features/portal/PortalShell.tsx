import { failure } from '@repo/browser/portal';
import {
  ApxDentaLogo,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@repo/ui/components';
import { useMutation } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import {
  Bell,
  CalendarDays,
  ClipboardList,
  House,
  LogOut,
  ReceiptText,
  UserRound,
} from 'lucide-react';
import type React from 'react';

import { notices, type PageProps } from './__helpers';
import { usePortal } from './use-portal';

const links = [
  { page: 'home', label: 'Home', icon: House },
  { page: 'visits', label: 'Visits', icon: CalendarDays },
  { page: 'dental', label: 'Dental', icon: ClipboardList },
  { page: 'bills', label: 'Bills', icon: ReceiptText },
  { page: 'profile', label: 'Profile', icon: UserRound },
];

type Props = PageProps & { page: string; children: React.ReactNode };

const PortalShell: React.FC<Props> = ({ page, data, children }) => {
  const { identity } = data;
  const { portal } = usePortal();

  const exit = useMutation(
    portal.signOut.mutationOptions({
      onSuccess: () => window.location.replace('/portal'),
      onError: failure,
    }),
  );

  const unread = notices(data).filter(
    (item) => !identity.readAt || item.at > identity.readAt,
  ).length;

  const active = ['book', 'intake'].includes(page) ? 'visits' : page;

  return (
    <div className="patient-portal min-h-dvh md:grid md:grid-cols-[216px_1fr]">
      <aside className="pp-sidebar">
        <ApxDentaLogo
          className="hidden! md:inline-flex! mb-12 px-3"
          iconClassName="size-8"
          textClassName="text-xl"
        />
        <nav
          aria-label="Patient portal"
          className="flex justify-around md:flex-col gap-1"
        >
          {links.map(({ icon: Icon, label, page: target }) => (
            <Link
              key={target}
              to="/portal/$page"
              params={{ page: target }}
              className="pp-tab"
              aria-current={target === active ? 'page' : undefined}
            >
              <Icon size={20} />
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 pb-28 md:pb-12">
        <header className="bg-white border-b border-slate-200">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3 md:px-10">
            <div className="min-w-0">
              <div className="text-xs text-slate-500">Patient portal</div>
              <div className="truncate font-semibold">{identity.clinic}</div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                className="relative grid size-11 place-items-center rounded-full hover:bg-slate-100"
                to="/portal/$page"
                params={{ page: 'updates' }}
                aria-label={'Notifications, ' + unread + ' unread'}
              >
                <Bell size={21} />
                {unread > 0 && (
                  <span className="absolute top-0 right-0 rounded-full bg-primary text-white text-[11px] px-1.5">
                    {unread}
                  </span>
                )}
              </Link>
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger
                  aria-label="Profile menu"
                  className="pp-icon"
                >
                  {identity.firstName[0]}
                  {identity.lastName[0]}
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  sideOffset={8}
                  collisionPadding={12}
                  className="w-64 max-w-[calc(100vw-24px)] rounded-xl"
                >
                  <DropdownMenuLabel className="grid gap-1 px-3 py-2">
                    <span className="truncate font-semibold">
                      {identity.firstName} {identity.lastName}
                    </span>
                    <span className="truncate text-xs font-normal text-slate-500">
                      {identity.email}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    asChild
                    className="min-h-11 rounded-lg px-3"
                  >
                    <Link to="/portal/$page" params={{ page: 'profile' }}>
                      <UserRound />
                      My profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="min-h-11 rounded-lg px-3"
                    disabled={exit.isPending}
                    onSelect={() => exit.mutate()}
                  >
                    <LogOut />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-5xl space-y-6 px-5 pt-7 md:px-10 md:pt-10">
          {children}
        </main>
      </div>
    </div>
  );
};

export default PortalShell;
