import { Component, EventEmitter, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@ngneat/transloco';
import { ListItemSkeletonComponent } from '@shared/ui/skeleton/list-item-skeleton.component';
import type { Organization } from '@core/organizations/organization.models';

@Component({
  selector: 'app-dashboard-organizations',
  standalone: true,
  imports: [RouterLink, TranslocoPipe, ListItemSkeletonComponent],
  template: `
    <section class="space-y-4 mb-10">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-medium text-slate-200">
          {{ 'dashboard.orgs.title' | transloco }}
        </h2>
        @if (canCreateOrganization()) {
          <button
            type="button"
            class="rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-300 transition-colors"
            (click)="createClicked.emit()"
          >
            {{ 'dashboard.orgs.create' | transloco }}
          </button>
        }
      </div>

      @if (loading()) {
        <app-list-item-skeleton [items]="2" [compact]="true"></app-list-item-skeleton>
      } @else if (organizations().length === 0) {
        <div class="rounded-xl border border-slate-700/80 bg-slate-900/50 px-6 py-8 text-center">
          <p class="text-slate-400 text-sm">{{ 'dashboard.orgs.empty' | transloco }}</p>
        </div>
      } @else {
        <ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          @for (org of organizations(); track org.id) {
            <li>
              <a
                [routerLink]="['/app', 'org', org.slug]"
                class="block rounded-xl border border-slate-700/80 bg-slate-900/50 px-4 py-4 hover:border-amber-400/50 hover:bg-slate-900 transition-colors"
              >
                <span class="font-medium text-slate-100">{{ org.name }}</span>
                @if (org.description) {
                  <p class="mt-1 text-xs text-slate-400 line-clamp-2">{{ org.description }}</p>
                }
              </a>
            </li>
          }
        </ul>
      }
    </section>
  `,
})
export class DashboardOrganizationsComponent {
  readonly organizations = input.required<ReadonlyArray<Organization>>();
  readonly loading = input.required<boolean>();
  readonly canCreateOrganization = input.required<boolean>();

  readonly createClicked = output<void>();
}

