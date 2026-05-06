export type SideMenuItemId =
  | 'dashboard'
  | 'organizations'
  | 'projects'
  | 'team'
  | 'settings'
  | 'admin-organizations'
  | 'admin-users'
  | 'admin-billing';

/**
 * Rôles de visibilité (filtré dans SideMenuComponent via AuthStore).
 * - All : tout utilisateur connecté
 * - AppAdmin : uniquement si user.is_app_admin === true
 */
export enum VisibleFor {
  All = 'all',
  AppAdmin = 'app_admin',
}

export type SideMenuVisibleFor = VisibleFor | VisibleFor[];

export interface SideMenuItem {
  id: SideMenuItemId;
  labelKey: string;
  iconLabel: string;
  route?: string | string[];
  /** Visible si le user a au moins un des rôles. Défaut : [VisibleFor.All]. */
  visibleFor?: SideMenuVisibleFor;
}

export interface SideMenuSection {
  titleKey: string;
  items: SideMenuItem[];
  /** Visible si le user a au moins un des rôles. Défaut : [VisibleFor.All]. */
  visibleFor?: SideMenuVisibleFor;
}

export const SIDE_MENU_SECTIONS: SideMenuSection[] = [
  {
    titleKey: 'appNav.sections.main',
    items: [
      {
        id: 'dashboard',
        labelKey: 'appNav.items.dashboard',
        iconLabel: 'DB',
        route: '/app',
        visibleFor: VisibleFor.All,
      },
      {
        id: 'organizations',
        labelKey: 'appNav.items.organizations',
        iconLabel: 'ORG',
        route: '/app/organizations',
        visibleFor: VisibleFor.AppAdmin,
      },
      {
        id: 'projects',
        labelKey: 'appNav.items.projects',
        iconLabel: 'PRJ',
        route: '/app/projects',
        visibleFor: VisibleFor.All,
      },
      {
        id: 'team',
        labelKey: 'appNav.items.team',
        iconLabel: 'EQ',
        route: '/app/team',
        visibleFor: VisibleFor.All,
      },
      {
        id: 'settings',
        labelKey: 'appNav.items.settings',
        iconLabel: '⚙',
        route: '/app/settings',
        visibleFor: VisibleFor.All,
      },
    ],
  },
  {
    titleKey: 'appNav.sections.admin',
    visibleFor: VisibleFor.AppAdmin,
    items: [
      {
        id: 'admin-organizations',
        labelKey: 'appNav.items.organizations',
        iconLabel: 'ORG',
        route: '/app/admin/organizations',
        visibleFor: VisibleFor.AppAdmin,
      },
      {
        id: 'admin-users',
        labelKey: 'appNav.items.adminUsers',
        iconLabel: 'USR',
        route: '/app/admin/users',
        visibleFor: VisibleFor.AppAdmin,
      },
      {
        id: 'admin-billing',
        labelKey: 'appNav.items.adminBilling',
        iconLabel: 'BIL',
        route: '/app/admin/billing',
        visibleFor: VisibleFor.AppAdmin,
      },
    ],
  },
];
