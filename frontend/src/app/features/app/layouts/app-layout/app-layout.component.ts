import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { TranslocoPipe } from '@ngneat/transloco';

import { AuthStore } from '@core/auth/auth.store';
import type { SideMenuItemId } from '@features/app/components/side-menu/side-menu.config';
import { SideMenuComponent } from '@features/app/components/side-menu/side-menu.component';

@Component({
  selector: 'app-app-layout',
  standalone: true,
  imports: [RouterOutlet, SideMenuComponent, TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (mobileMenuOpen()) {
      <div
        class="fixed inset-0 z-40 bg-black/50 lg:hidden"
        (click)="mobileMenuOpen.set(false)"
        aria-hidden="true"
      ></div>
    }

    <div class="flex h-screen bg-slate-950 text-slate-50">
      <div
        class="fixed inset-y-0 left-0 z-50 transform border-r border-slate-800 bg-slate-950 transition-transform duration-200 ease-in-out lg:static lg:z-auto"
        [class.translate-x-0]="mobileMenuOpen()"
        [class.-translate-x-full]="!mobileMenuOpen()"
        [class.lg:translate-x-0]="true"
      >
        <div class="flex h-full flex-col min-h-0">
          <div class="flex-1 min-h-0 overflow-auto">
            <app-side-menu [activeId]="menuActiveId()" />
          </div>
          <div class="shrink-0 border-t border-slate-800 px-3 py-3">
            <p class="text-xs text-slate-400 truncate mb-1">{{ userName() }}</p>
            <button
              type="button"
              class="text-xs text-slate-300 hover:text-amber-300 transition-colors"
              (click)="logout()"
            >
              {{ 'dashboard.logout' | transloco }}
            </button>
          </div>
        </div>
      </div>

      <div class="flex flex-1 flex-col min-w-0">
        <header
          class="lg:hidden flex items-center gap-4 px-4 py-3 border-b border-slate-800 shrink-0"
        >
          <button
            type="button"
            class="inline-flex items-center justify-center rounded-lg p-2 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
            (click)="mobileMenuOpen.set(true)"
            [attr.aria-label]="'appNav.expand' | transloco"
          >
            <span class="text-lg leading-none">☰</span>
          </button>
          <span class="font-semibold text-slate-200 truncate">
            {{ 'common.appName' | transloco }}
          </span>
          <span class="ml-auto text-sm text-slate-400 truncate">
            {{ userName() }}
          </span>
        </header>

        <main class="flex-1 overflow-y-auto min-h-0 px-6 lg:px-10 py-10">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
})
export class AppLayoutComponent {
  private readonly router = inject(Router);
  private readonly authStore = inject(AuthStore);

  protected readonly mobileMenuOpen = signal(false);

  protected readonly userName = computed(() => {
    const u = this.authStore.user();
    return u ? `${u.first_name} ${u.last_name}` : '';
  });

  protected readonly menuActiveId = computed<SideMenuItemId | null>(() => {
    const url = this.router.url;
    if (url.includes('/app/admin/billing')) return 'admin-billing';
    if (url.includes('/app/admin/users')) return 'admin-users';
    if (url.includes('/app/admin/organizations')) return 'admin-organizations';
    if (url.includes('/app/organizations')) return 'organizations';
    if (url.includes('/app/projects')) return 'projects';
    if (url.includes('/app/team')) return 'team';
    if (url.includes('/app/settings')) return 'settings';
    return 'dashboard';
  });

  protected logout(): void {
    this.authStore.logout();
    this.router.navigate(['/']);
  }
}
