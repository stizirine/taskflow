import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@ngneat/transloco';
import { ListItemSkeletonComponent } from '@shared/ui/skeleton/list-item-skeleton.component';
import { RelativeTimePipe } from './relative-time.pipe';

export interface DashboardActivity {
  ticket_id: string;
  project_id: string;
  ticket_key: string;
  ticket_title: string;
  updated_at: string;
}

@Component({
  selector: 'app-dashboard-recent-activity',
  standalone: true,
  imports: [RouterLink, TranslocoPipe, ListItemSkeletonComponent, RelativeTimePipe],
  template: `
    <section class="mb-10">
      <h2 class="text-lg font-medium text-slate-200 mb-4">
        {{ 'dashboard.recentActivity.title' | transloco }}
      </h2>

      @if (loading()) {
        <div class="rounded-xl border border-slate-700/80 bg-slate-900/50 px-4 py-4">
          <app-list-item-skeleton [items]="3" [compact]="true"></app-list-item-skeleton>
        </div>
      } @else if (!hasRecentActivity()) {
        <div class="rounded-xl border border-dashed border-slate-700/80 bg-slate-900/30 px-6 py-8 text-center">
          <p class="text-slate-400 text-sm">{{ 'dashboard.recentActivity.empty' | transloco }}</p>
        </div>
      } @else {
        <div class="rounded-xl border border-slate-700/80 bg-slate-900/50 divide-y divide-slate-800/80">
          @for (activity of activities(); track activity.ticket_id) {
            <a
              [routerLink]="['/app', 'projects', activity.project_id]"
              class="flex items-center gap-4 px-4 py-3 hover:bg-slate-800/50 transition-colors cursor-pointer"
            >
              <div class="h-8 w-8 rounded-lg bg-slate-700/50 flex items-center justify-center shrink-0">
                <span class="text-sm">🔄</span>
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                  <span class="text-[10px] font-mono text-slate-500">{{ activity.ticket_key }}</span>
                  <span class="text-[10px] text-slate-500">{{ 'dashboard.recentActivity.updated' | transloco }}</span>
                </div>
                <p class="text-sm font-medium text-slate-100 truncate">
                  {{ activity.ticket_title }}
                </p>
              </div>
              <span class="text-[10px] text-slate-500 shrink-0">
                {{ activity.updated_at | relativeTime }}
              </span>
            </a>
          }
        </div>
      }
    </section>
  `,
})
export class DashboardRecentActivityComponent {
  readonly loading = input.required<boolean>();
  readonly hasRecentActivity = input.required<boolean>();
  readonly activities = input.required<ReadonlyArray<DashboardActivity>>();
}

