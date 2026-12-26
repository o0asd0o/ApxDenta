import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from '@repo/ui/components/sidebar';
import { useLocation } from '@tanstack/react-router';
import type React from 'react';

import { useIsMobile } from '@/hooks/use-mobile';
import { useViewer } from '@/hooks/use-viewer';

import { UserMenu } from '../header/UserMenu';
import { CompanySection } from './company/CompanySection';
import { EXTRA_MENUS, workspaceMenu } from './side-bar-menu';
import { SideBarButton } from './SideBarButton';
import { SideBarLogo } from './SideBarLogo';
import { SideTrigger } from './SideTrigger';

const AppSideBar: React.FC = () => {
  const location = useLocation();
  const { setOpenMobile, toggleSidebar } = useSidebar();
  const isMobile = useIsMobile();

  const viewer = useViewer();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-15 md:h-18 justify-center border-b">
        <SideTrigger />
        <SideBarLogo />
      </SidebarHeader>

      <SidebarContent className="gap-3 pt-3 pb-2">
        <div className="px-2">
          <CompanySection
            name="Avicena Clinic"
            slogan="845 Euclid Avenue, CA"
          />
        </div>
        {workspaceMenu(viewer).map((menu) => {
          if (menu.subMenu && !menu.path) {
            return (
              <SidebarGroup key={menu.title}>
                <SidebarGroupLabel>{menu.title}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {menu.subMenu.map((item) => (
                      <SideBarButton
                        key={`${item.path}-${item.title}`}
                        pathname={location.pathname}
                        item={item}
                        {...(isMobile && {
                          onClick: () => setTimeout(toggleSidebar, 100),
                        })}
                      />
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            );
          }

          return (
            <SidebarMenu className="px-3" key={`side-bar-menu-${menu.title}`}>
              <SidebarMenuItem key={menu.title}>
                <SideBarButton
                  key={`${menu.path}-${menu.title}`}
                  pathname={location.pathname}
                  item={menu}
                  {...(isMobile && {
                    onClick: () => setTimeout(toggleSidebar, 100),
                  })}
                />
              </SidebarMenuItem>
            </SidebarMenu>
          );
        })}
        <SidebarSeparator />
        {EXTRA_MENUS.map((menu) => (
          <SidebarMenu className="px-3" key={`side-bar-menu-${menu.title}`}>
            <SidebarMenuItem key={menu.title}>
              <SideBarButton
                key={`${menu.path}-${menu.title}`}
                pathname={location.pathname}
                item={menu}
                {...(isMobile && {
                  onClick: () => setTimeout(toggleSidebar, 100),
                })}
              />
            </SidebarMenuItem>
          </SidebarMenu>
        ))}
      </SidebarContent>
      <div className="flex md:hidden items-center p-2 [&>button]:w-full! justify-center gap-2 divide-accent-foreground border-t border-s-gray-200">
        <UserMenu modal={false} onNavigate={() => setOpenMobile(false)} />
      </div>
    </Sidebar>
  );
};

export { AppSideBar };

export default AppSideBar;
