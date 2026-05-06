Plan d'implémentation — Side Menu adaptatif par rôle
Vue d'ensemble
Phase 1 ─ Auth & Rôles        ██████░░░░░░░░░░  Fondations
Phase 2 ─ Config menu         ████████░░░░░░░░  Structure données
Phase 3 ─ Composant menu      ██████████░░░░░░  UI & filtrage
Phase 4 ─ Guards routes       ████████████░░░░  Sécurité
Phase 5 ─ Mobile & polish     ██████████████░░  UX
Phase 6 ─ Tests               ████████████████  Fiabilité
Phase 1 — Auth Store & modèle utilisateur
1.1 Modèle utilisateur
export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  avatar_url: string | null;
  is_active: boolean;
  is_app_admin: boolean;
    /** Rôles organisationnels (futur) */
  org_roles?: OrgRole[];
}

export enum OrgRole {
  ADMIN = 'admin',
  MEMBER = 'member',
  GUEST = 'guest',
}
1.2 Auth Store (SignalStore)

1.3 Flux de connexion
┌──────────┐    ┌──────────┐    ┌──────────────┐    ┌────────────┐
│  Login   │───▶│ API call │───▶│ AuthStore    │───▶│ Redirect   │
│  Page    │    │ POST     │    │ setSession() │    │ /app       │
└──────────┘    │ /login   │    └──────┬───────┘    └────────────┘
                └──────────┘           │
                                       ▼
                              user.is_app_admin ?
                              ┌───────┴────────┐
                              │ true           │ false
                              ▼                ▼
                         Menu complet    Menu filtré

Phase 2 — Configuration du menu
2.1 Modèle enrichi
// src/app/shared/components/side-menu/side-menu.config.ts

export type SideMenuItemId =
  | 'dashboard'
  | 'organizations'
  | 'projects'
  | 'team'
  | 'settings'
  | 'admin-users'     // ← nouveau
  | 'admin-billing';  // ← nouveau

export enum VisibleFor {
  All = 'all',
  AppAdmin = 'app_admin',
}

export type SideMenuVisibleFor = VisibleFor | VisibleFor[];

export interface SideMenuItem {
  id: SideMenuItemId;
  labelKey: string;
  icon: string;           // nom d'icône (lucide, heroicons, etc.)
  route?: string | string[];
  visibleFor?: SideMenuVisibleFor;
  /** Badge dynamique (notifications, compteur) */
  badge?: () => number | null;
}

export interface SideMenuSection {
  titleKey: string;
  items: SideMenuItem[];
  visibleFor?: SideMenuVisibleFor;  // ← filtrage au niveau section aussi
}

2.2 Configuration du menu
// side-menu.config.ts (suite)

export const SIDE_MENU_SECTIONS: SideMenuSection[] = [
  // ─── Section principale (tous) ───
  {
    titleKey: 'appNav.sections.main',
    items: [
      {
        id: 'dashboard',
        labelKey: 'appNav.items.dashboard',
        icon: 'layout-dashboard',
        route: '/app',
        visibleFor: [VisibleFor.All],
      },
      {
        id: 'projects',
        labelKey: 'appNav.items.projects',
        icon: 'folder-kanban',
        route: '/app/projects',
        visibleFor: [VisibleFor.All],
      },
      {
        id: 'team',
        labelKey: 'appNav.items.team',
        icon: 'users',
        route: '/app/team',
        visibleFor: [VisibleFor.All],
      },
    ],
  },

  // ─── Section admin (app_admin uniquement) ───
  {
    titleKey: 'appNav.sections.admin',
    visibleFor: [VisibleFor.AppAdmin],
    items: [
      {
        id: 'admin-users',
        labelKey: 'appNav.items.adminUsers',
        icon: 'shield-check',
        route: '/app/admin/users',
        visibleFor: [VisibleFor.AppAdmin],
      },
      {
        id: 'organizations',
        labelKey: 'appNav.items.organizations',
        icon: 'building-2',
        route: '/app/organizations',
        visibleFor: [VisibleFor.AppAdmin],
      },
      {
        id: 'admin-billing',
        labelKey: 'appNav.items.adminBilling',
        icon: 'credit-card',
        route: '/app/admin/billing',
        visibleFor: [VisibleFor.AppAdmin],
      },
    ],
  },

  // ─── Section bas de page (tous) ───
  {
    titleKey: 'appNav.sections.other',
    items: [
      {
        id: 'settings',
        labelKey: 'appNav.items.settings',
        icon: 'settings',
        route: '/app/settings',
        visibleFor: [VisibleFor.All]
      },
    ],
  },
];

2.3 Helper de filtrage (pur, testable)
// src/app/shared/components/side-menu/side-menu.helpers.ts

import type { SideMenuSection, SideMenuVisibleFor } from './side-menu.config';
import { VisibleFor } from './side-menu.config';

/**
 * Vérifie si un rôle unique est satisfait.
 */
function matchesRole(role: VisibleFor, isAppAdmin: boolean): boolean {
  switch (role) {
    case VisibleFor.All:
      return true;
    case VisibleFor.AppAdmin:
      return isAppAdmin;
    default:
      return false;
  }
}

/**
 * Vérifie si au moins un rôle du tableau est satisfait.
 */
export function isVisibleFor(
  visibleFor: SideMenuVisibleFor | undefined,
  isAppAdmin: boolean
): boolean {
  const roles = Array.isArray(visibleFor)
    ? visibleFor
    : [visibleFor ?? VisibleFor.All];
  return roles.some((role) => matchesRole(role, isAppAdmin));
}

/**
 * Filtre les sections et items selon le rôle.
 * Fonction pure → facile à tester.
 */
export function filterSections(
  sections: SideMenuSection[],
  isAppAdmin: boolean
): SideMenuSection[] {
  return sections
    .filter((section) => isVisibleFor(section.visibleFor, isAppAdmin))
    .map((section) => ({
      ...section,
      items: section.items.filter((item) =>
        isVisibleFor(item.visibleFor, isAppAdmin)
      ),
    }))
    .filter((section) => section.items.length > 0);
}
Phase 3 — Composant Side Menu
3.1 Structure fichiers
src/app/shared/components/side-menu/
├── side-menu.config.ts          # types + données
├── side-menu.helpers.ts         # filtrage pur
├── side-menu.component.ts       # conteneur
├── side-menu-item.component.ts  # item (sous-composant)
└── side-menu.component.spec.ts  # tests

3.2 Sous-composant item
// side-menu-item.component.ts

import {
  Component,
  ChangeDetectionStrategy,
  input,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoPipe } from '@ngneat/transloco';

import type { SideMenuItem } from './side-menu.config';

@Component({
  selector: 'app-side-menu-item',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (item().route; as route) {
      <a
        [routerLink]="route"
        routerLinkActive="bg-slate-800/80 text-slate-50"
        #rla="routerLinkActive"
        [routerLinkActiveOptions]="{ exact: item().id === 'dashboard' }"
        class="group w-full flex items-center gap-2 rounded-lg px-3 py-2
               text-slate-300 hover:bg-slate-800/50 transition-colors"
        [attr.title]="collapsed() ? (item().labelKey | transloco) : null"
      >
        <ng-container
          *ngTemplateOutlet="iconTpl; context: { $implicit: rla.isActive }"
        />
      </a>
    } @else {
      <button
        type="button"
        class="group w-full flex items-center gap-2 rounded-lg px-3 py-2
               text-slate-300 hover:bg-slate-800/50 transition-colors"
        [attr.title]="collapsed() ? (item().labelKey | transloco) : null"
      >
        <ng-container
          *ngTemplateOutlet="iconTpl; context: { $implicit: false }"
        />
      </button>
    }

    <ng-template #iconTpl let-active>
      <span
        class="inline-flex h-7 w-7 shrink-0 items-center justify-center
               rounded-md text-xs font-semibold transition-colors"
        [class]="active
          ? 'bg-amber-400/90 text-slate-950'
          : 'bg-slate-800 text-slate-200 group-hover:bg-slate-700'"
      >
        {{ item().icon }}
      </span>
      @if (!collapsed()) {
        <span class="truncate">{{ item().labelKey | transloco }}</span>
      }
    </ng-template>
  `,
})
export class SideMenuItemComponent {
  readonly item = input.required<SideMenuItem>();
  readonly collapsed = input(false);
}

3.3 Composant conteneur
// side-menu.component.ts

import {
  Component,
  ChangeDetectionStrategy,
  computed,
  inject,
  signal,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TranslocoPipe } from '@ngneat/transloco';

import { AuthStore } from '@core/auth/auth.store';

import { SIDE_MENU_SECTIONS } from './side-menu.config';
import { filterSections } from './side-menu.helpers';
import { SideMenuItemComponent } from './side-menu-item.component';

const STORAGE_KEY = 'taskflow_side_menu_collapsed';

@Component({
  selector: 'app-side-menu',
  standalone: true,
  imports: [TranslocoPipe, SideMenuItemComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside
      class="h-full flex flex-col bg-slate-950 border-r border-slate-800
             transition-[width] duration-200 ease-in-out"
      [class.w-20]="collapsed()"
      [class.w-64]="!collapsed()"
      role="navigation"
      [attr.aria-label]="'appNav.ariaLabel' | transloco"
    >
      <!-- ─── Header ─── -->
      <div class="flex items-center justify-between px-3 py-4">
        @if (!collapsed()) {
          <span class="text-sm font-semibold text-slate-200 truncate">
            TaskFlow
          </span>
        }
        <button
          type="button"
          class="inline-flex h-7 w-7 items-center justify-center rounded-full
                 bg-slate-800 text-[11px] text-slate-200
                 hover:bg-slate-700 transition-colors ml-auto"
          (click)="toggleCollapsed()"
          [attr.aria-expanded]="!collapsed()"
          [attr.aria-label]="
            collapsed()
              ? ('appNav.expand' | transloco)
              : ('appNav.collapse' | transloco)
          "
        >
          {{ collapsed() ? '›' : '‹' }}
        </button>
      </div>

      <!-- ─── Sections ─── -->
      <nav class="flex-1 overflow-y-auto px-2 space-y-6">
        @for (section of sections(); track section.titleKey) {
          <div>
            @if (!collapsed()) {
              <p
                class="px-3 mb-2 text-[10px] font-semibold uppercase
                       tracking-[0.16em] text-slate-500"
              >
                {{ section.titleKey | transloco }}
              </p>
            }
            <ul class="space-y-0.5">
              @for (item of section.items; track item.id) {
                <li>
                  <app-side-menu-item
                    [item]="item"
                    [collapsed]="collapsed()"
                  />
                </li>
              }
            </ul>
          </div>
        }
      </nav>

      <!-- ─── Footer (user avatar, logout) ─── -->
      <div class="border-t border-slate-800 px-3 py-3">
        @if (!collapsed()) {
          <p class="text-xs text-slate-400 truncate">
            {{ userName() }}
          </p>
        }
      </div>
    </aside>
  `,
})
export class SideMenuComponent {
  private readonly authStore = inject(AuthStore);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly collapsed = signal(this.readCollapsed());

  protected readonly userName = computed(
    () => this.authStore.user()?.display_name ?? ''
  );

  /** Sections filtrées — recalculé quand user() change. */
  protected readonly sections = computed(() =>
    filterSections(SIDE_MENU_SECTIONS, this.authStore.isAppAdmin())
  );

  // ─── collapse persistence ───

  private readCollapsed(): boolean {
    if (!this.isBrowser) return false;
    try {
      return localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  }

  protected toggleCollapsed(): void {
    this.collapsed.update((v) => {
      const next = !v;
      if (this.isBrowser) {
        try {
          localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
        } catch { /* quota */ }
      }
      return next;
    });
  }
}

Phase 4 — Guards de routes (sécurité)
4.1 Guard admin

// src/app/core/auth/guards/app-admin.guard.ts

import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { AuthStore } from '@core/auth/auth.store';

export const appAdminGuard: CanActivateFn = () => {
  const auth = inject(AuthStore);
  const router = inject(Router);

  if (auth.isAppAdmin()) return true;

  // Redirect vers dashboard + toast d'erreur si besoin
  return router.createUrlTree(['/app']);
};

4.2 Guard organisation
      // ─── Routes admin protégées ───
      {
        path: 'admin',
        canActivate: [appAdminGuard],
        children: [
          {
            path: 'organizations',
            loadComponent: () => import('./pages/admin/organizations/admin-organizations.component'),
          },
          {
            path: 'users',
            loadComponent: () => import('./pages/admin/users/admin-users.component'),
          },
          {
            path: 'billing',
            loadComponent: () => import('./pages/admin/billing/admin-billing.component'),
          },
        ],
      },

4.4 Matrice sécurité

┌────────────────────┬────────────┬──────────────┬───────────────┐
│ Route              │ Menu       │ Guard        │ API backend   │
│                    │ (UI only)  │ (navigation) │ (vrai verrou) │
├────────────────────┼────────────┼──────────────┼───────────────┤
│ /app               │ All        │ authGuard    │ auth token    │
│ /app/organizations │ AppAdmin   │ appAdmin     │ admin check   │
│ /app/projects      │ All        │ authGuard    │ auth token    │
│ /app/team          │ All        │ authGuard    │ auth token    │
│ /app/settings      │ All        │ authGuard    │ auth token    │
│ /app/admin/users   │ AppAdmin   │ appAdmin     │ admin check   │
│ /app/admin/billing │ AppAdmin   │ appAdmin     │ admin check   │
└────────────────────┴────────────┴──────────────┴───────────────┘

   3 couches de protection : UI → Guard → API
Phase 5 — Responsive mobile
5.1 Layout principal
// src/app/layouts/app-layout/app-layout.component.ts

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, SideMenuComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Overlay mobile -->
    @if (mobileMenuOpen()) {
      <div
        class="fixed inset-0 z-40 bg-black/50 lg:hidden"
        (click)="mobileMenuOpen.set(false)"
      ></div>
    }

    <div class="flex h-screen">
      <!-- Sidebar -->
      <div
        class="fixed inset-y-0 left-0 z-50 lg:static lg:z-auto
               transform transition-transform duration-200"
        [class.translate-x-0]="mobileMenuOpen()"
        [class.-translate-x-full]="!mobileMenuOpen()"
        [class.lg:translate-x-0]="true"
      >
        <app-side-menu />
      </div>

      <!-- Main -->
      <div class="flex-1 flex flex-col min-w-0">
        <!-- Top bar mobile -->
        <header class="lg:hidden flex items-center px-4 py-3 border-b border-slate-800">
          <button
            type="button"
            class="text-slate-300 hover:text-white"
            (click)="mobileMenuOpen.set(true)"
          >
            ☰
          </button>
          <span class="ml-3 font-semibold text-slate-200">TaskFlow</span>
        </header>

        <main class="flex-1 overflow-y-auto p-6">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
})
export class AppLayoutComponent {
  protected readonly mobileMenuOpen = signal(false);
}