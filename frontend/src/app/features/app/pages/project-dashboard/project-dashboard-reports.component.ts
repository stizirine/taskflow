import { Component, computed, inject, input, OnInit, effect } from '@angular/core';
import { TranslocoPipe } from '@ngneat/transloco';

import { SprintStore } from '@core/sprints/sprint.store';
import { SprintStatus } from '@core/sprints/sprint.models';
import { SprintBurndownComponent } from '@features/app/components/sprint-burndown/sprint-burndown.component';
import { SprintVelocityComponent } from '@features/app/components/sprint-velocity/sprint-velocity.component';
import { SprintCfdComponent } from '@features/app/components/sprint-cfd/sprint-cfd.component';
import { ChartSkeletonComponent } from '@shared/ui/skeleton/chart-skeleton.component';

@Component({
  selector: 'app-project-dashboard-reports',
  standalone: true,
  imports: [TranslocoPipe, SprintBurndownComponent, SprintVelocityComponent, SprintCfdComponent, ChartSkeletonComponent],
  template: `
    <section class="rounded-2xl border border-slate-800/80 bg-slate-950/80 px-5 py-5">
      <header class="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 class="text-lg font-semibold text-slate-50">
            {{ 'sprints.view.reports' | transloco }}
          </h2>
          <p class="mt-1 text-xs text-slate-400">
            {{ 'reports.helper' | transloco }}
          </p>
        </div>
      </header>

      <div class="grid gap-6 lg:grid-cols-2">
        <!-- Burndown Chart -->
        <article class="rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-4">
          <div class="mb-3">
            <h3 class="text-sm font-semibold text-slate-50">
              {{ 'reports.burndown.title' | transloco }}
            </h3>
            <p class="mt-1 text-xs text-slate-400">
              @if (activeSprint(); as sprint) {
                {{ sprint.name }}
              } @else {
                {{ 'reports.burndown.helper' | transloco }}
              }
            </p>
          </div>
          @if (sprintStore.burndownLoading()) {
            <app-chart-skeleton height="8rem"></app-chart-skeleton>
          } @else if (sprintStore.burndownPoints().length) {
            <app-sprint-burndown [points]="sprintStore.burndownPoints()"></app-sprint-burndown>
          } @else {
            <div class="flex items-center justify-center h-32 rounded-lg border border-dashed border-slate-700 bg-slate-900/40">
              <span class="text-xs text-slate-500">{{ 'reports.burndown.noData' | transloco }}</span>
            </div>
          }
        </article>

        <!-- Velocity Chart -->
        <article class="rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-4">
          <div class="mb-3">
            <h3 class="text-sm font-semibold text-slate-50">
              {{ 'reports.velocity.title' | transloco }}
            </h3>
            <p class="mt-1 text-xs text-slate-400">
              {{ 'reports.velocity.helper' | transloco }}
            </p>
          </div>
          @if (sprintStore.velocityLoading()) {
            <app-chart-skeleton height="8rem"></app-chart-skeleton>
          } @else if (sprintStore.velocityPoints().length) {
            <app-sprint-velocity [points]="sprintStore.velocityPoints()"></app-sprint-velocity>
          } @else {
            <div class="flex items-center justify-center h-32 rounded-lg border border-dashed border-slate-700 bg-slate-900/40">
              <span class="text-xs text-slate-500">{{ 'reports.velocity.noData' | transloco }}</span>
            </div>
          }
        </article>

        <!-- CFD Chart -->
        <article class="rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-4 lg:col-span-2">
          <div class="mb-3">
            <h3 class="text-sm font-semibold text-slate-50">
              {{ 'reports.cfd.title' | transloco }}
            </h3>
            <p class="mt-1 text-xs text-slate-400">
              {{ 'reports.cfd.helper' | transloco }}
            </p>
          </div>
          @if (sprintStore.cfdLoading()) {
            <app-chart-skeleton height="10rem"></app-chart-skeleton>
          } @else if (sprintStore.cfdPoints().length) {
            <app-sprint-cfd [points]="sprintStore.cfdPoints()"></app-sprint-cfd>
          } @else {
            <div class="flex items-center justify-center h-40 rounded-lg border border-dashed border-slate-700 bg-slate-900/40">
              <span class="text-xs text-slate-500">{{ 'reports.cfd.noData' | transloco }}</span>
            </div>
          }
        </article>
      </div>
    </section>
  `,
})
export class ProjectDashboardReportsComponent implements OnInit {
  protected readonly sprintStore = inject(SprintStore);

  projectId = input<string | null>();

  protected readonly activeSprint = computed(() => {
    return this.sprintStore.sprints().find((s) => s.status === SprintStatus.ACTIVE) ?? null;
  });

  private readonly loadDataEffect = effect(() => {
    const sprint = this.activeSprint();
    if (sprint) {
      this.sprintStore.loadBurndown(sprint.id);
    }
  });

  ngOnInit(): void {
    const pid = this.projectId();
    if (pid) {
      this.sprintStore.loadVelocity(pid);
      this.sprintStore.loadCfd(pid);
    }
  }
}

