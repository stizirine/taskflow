import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@ngneat/transloco';

@Component({
  selector: 'app-dashboard-status-breakdown',
  standalone: true,
  imports: [TranslocoPipe],
  template: `
    <section class="mb-10">
      <h2 class="text-lg font-medium text-slate-200 mb-4">
        {{ 'dashboard.statusBreakdown.title' | transloco }}
      </h2>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-xl border border-slate-700/80 bg-slate-900/50 px-4 py-3 flex items-center gap-3">
          <div class="h-10 w-10 rounded-lg bg-slate-700/50 flex items-center justify-center">
            <span class="text-lg">📋</span>
          </div>
          <div>
            <p class="text-xs text-slate-400">{{ 'tickets.status.TODO' | transloco }}</p>
            <p class="text-xl font-semibold text-slate-100">{{ todoCount() }}</p>
          </div>
        </div>
        <div class="rounded-xl border border-slate-700/80 bg-slate-900/50 px-4 py-3 flex items-center gap-3">
          <div class="h-10 w-10 rounded-lg bg-blue-900/30 flex items-center justify-center">
            <span class="text-lg">🔄</span>
          </div>
          <div>
            <p class="text-xs text-slate-400">{{ 'tickets.status.IN_PROGRESS' | transloco }}</p>
            <p class="text-xl font-semibold text-blue-400">{{ inProgressCount() }}</p>
          </div>
        </div>
        <div class="rounded-xl border border-slate-700/80 bg-slate-900/50 px-4 py-3 flex items-center gap-3">
          <div class="h-10 w-10 rounded-lg bg-emerald-900/30 flex items-center justify-center">
            <span class="text-lg">✅</span>
          </div>
          <div>
            <p class="text-xs text-slate-400">{{ 'tickets.status.DONE' | transloco }}</p>
            <p class="text-xl font-semibold text-emerald-400">{{ doneCount() }}</p>
          </div>
        </div>
        <div class="rounded-xl border border-slate-700/80 bg-slate-900/50 px-4 py-3 flex items-center gap-3">
          <div class="h-10 w-10 rounded-lg bg-amber-900/30 flex items-center justify-center">
            <span class="text-lg">📊</span>
          </div>
          <div>
            <p class="text-xs text-slate-400">{{ 'dashboard.stats.total' | transloco }}</p>
            <p class="text-xl font-semibold text-slate-100">{{ totalCount() }}</p>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class DashboardStatusBreakdownComponent {
  readonly todoCount = input.required<number>();
  readonly inProgressCount = input.required<number>();
  readonly doneCount = input.required<number>();
  readonly totalCount = input.required<number>();
}

