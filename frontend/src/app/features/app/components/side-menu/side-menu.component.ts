import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoPipe } from '@ngneat/transloco';

import { AuthStore } from '@core/auth/auth.store';

import type { SideMenuItemId, SideMenuSection } from './side-menu.config';
import { SIDE_MENU_SECTIONS } from './side-menu.config';
import { filterSections } from './side-menu.helpers';

@Component({
  selector: 'app-side-menu',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslocoPipe],
  template: `
    <div
      class="h-full flex flex-col transition-[width] duration-200 w-full"
      [class.lg:w-20]="collapsed()"
      [class.lg:w-64]="!collapsed()"
    >
      <div class="flex items-center justify-end mb-3">
        <!-- <p class="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
          {{ 'appNav.main' | transloco }}
        </p> -->
        <button
          type="button"
          class="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 text-[11px] text-slate-200 hover:bg-slate-700 transition-colors"
          (click)="toggleCollapsed()"
          [attr.aria-pressed]="collapsed()"
          [attr.aria-label]="collapsed() ? 'Déplier le menu' : 'Replier le menu'"
        >
          {{ collapsed() ? '›' : '‹' }}
        </button>
      </div>

      <nav
        class="space-y-4"
        [class.items-center]="collapsed()"
        role="navigation"
        [attr.aria-label]="'appNav.ariaLabel' | transloco"
      >
        @for (section of sections(); track section.titleKey) {
          <div>
            @if (!collapsed()) {
              <p class="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 mb-2">
                {{ section.titleKey | transloco }}
              </p>
            }
            <ul class="space-y-1 text-sm">
              @for (item of section.items; track item.id) {
                <li>
                  @if (item.route) {
                    <a
                      [routerLink]="item.route"
                      routerLinkActive="bg-slate-800/80 text-slate-50"
                      [routerLinkActiveOptions]="{ exact: item.id === 'dashboard' }"
                      class="group w-full flex items-center gap-2 rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-900 transition-colors"
                      [attr.title]="collapsed() ? (item.labelKey | transloco) : null"
                    >
                      <span
                        class="inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-800 text-xs font-semibold text-slate-200"
                        [class.bg-amber-400/90]="item.id === activeId()"
                        [class.text-slate-950]="item.id === activeId()"
                      >
                        {{ item.iconLabel }}
                      </span>
                      @if (!collapsed()) {
                        <span>
                          {{ item.labelKey | transloco }}
                        </span>
                      }
                    </a>
                  } @else {
                    <button
                      type="button"
                      class="group w-full flex items-center gap-2 rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-900 transition-colors"
                      [attr.title]="collapsed() ? (item.labelKey | transloco) : null"
                    >
                      <span class="inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-800 text-xs font-semibold text-slate-200">
                        {{ item.iconLabel }}
                      </span>
                      @if (!collapsed()) {
                        <span>
                          {{ item.labelKey | transloco }}
                        </span>
                      }
                    </button>
                  }
                </li>
              }
            </ul>
          </div>
        }
      </nav>
    </div>
  `,
})
export class SideMenuComponent {
  readonly activeId = input<SideMenuItemId | null>(null);

  private readonly authStore = inject(AuthStore);
  protected readonly collapsed = signal(false);

  /** Sections et items filtrés selon le rôle (helper pur filterSections). */
  protected readonly sections = computed<SideMenuSection[]>(() =>
    filterSections(SIDE_MENU_SECTIONS, this.authStore.isAdmin()),
  );

  constructor() {
    try {
      const stored = localStorage.getItem('taskflow_side_menu_collapsed');
      if (stored === '1') {
        this.collapsed.set(true);
      }
    } catch {
      // ignore
    }
  }

  protected toggleCollapsed(): void {
    this.collapsed.update((value) => {
      const next = !value;
      try {
        localStorage.setItem('taskflow_side_menu_collapsed', next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  }
}
