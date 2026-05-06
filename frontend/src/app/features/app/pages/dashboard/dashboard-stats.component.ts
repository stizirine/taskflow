import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@ngneat/transloco';

@Component({
  selector: 'app-dashboard-stats',
  standalone: true,
  imports: [TranslocoPipe],
  template: `
    <section class="mb-10">
      <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-xl border border-slate-700/80 bg-slate-900/60 px-4 py-4">
          <p class="text-xs font-medium text-slate-400 mb-1">
            {{ 'dashboard.stats.myTasks' | transloco }}
          </p>
          <p class="text-2xl font-semibold text-amber-400">
            {{ myTasksCount() }}
          </p>
        </div>
        <div class="rounded-xl border border-slate-700/80 bg-slate-900/60 px-4 py-4">
          <p class="text-xs font-medium text-slate-400 mb-1">
            {{ 'dashboard.stats.inProgress' | transloco }}
          </p>
          <p class="text-2xl font-semibold text-blue-400">
            {{ inProgressCount() }}
          </p>
        </div>
        <div class="rounded-xl border border-slate-700/80 bg-slate-900/60 px-4 py-4">
          <p class="text-xs font-medium text-slate-400 mb-1">
            {{ 'dashboard.stats.activeSprints' | transloco }}
          </p>
          <p class="text-2xl font-semibold text-emerald-400">
            {{ activeSprintsCount() }}
          </p>
        </div>
        <div class="rounded-xl border border-slate-700/80 bg-slate-900/60 px-4 py-4">
          <p class="text-xs font-medium text-slate-400 mb-1">
            {{ 'dashboard.stats.overdue' | transloco }}
          </p>
          <p
            class="text-2xl font-semibold"
            [class.text-red-400]="overdueCount() > 0"
            [class.text-slate-100]="overdueCount() === 0"
          >
            {{ overdueCount() }}
          </p>
        </div>
      </div>
    </section>
  `,
})
export class DashboardStatsComponent {
  readonly myTasksCount = input.required<number>();
  readonly inProgressCount = input.required<number>();
  readonly activeSprintsCount = input.required<number>();
  readonly overdueCount = input.required<number>();
}

