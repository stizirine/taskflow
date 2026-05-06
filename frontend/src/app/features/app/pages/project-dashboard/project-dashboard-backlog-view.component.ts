import { Component, inject, input, output } from '@angular/core';
import { TranslocoPipe } from '@ngneat/transloco';

import { SprintBurndownComponent } from '@features/app/components/sprint-burndown/sprint-burndown.component';
import { SprintDetailComponent } from '../sprint-detail/sprint-detail.component';
import { ProjectBacklogComponent } from '../project-backlog/project-backlog.component';
import { SprintStore } from '@core/sprints/sprint.store';
import { EpicStore } from '@core/epics/epic.store';
import { ChartSkeletonComponent } from '@shared/ui/skeleton/chart-skeleton.component';

interface SprintSummary {
  id: string;
  name: string;
}

@Component({
  selector: 'app-project-dashboard-backlog-view',
  standalone: true,
  imports: [
    TranslocoPipe,
    SprintBurndownComponent,
    SprintDetailComponent,
    ProjectBacklogComponent,
    ChartSkeletonComponent,
  ],
  template: `
    <!-- Bloc Sprint (haut), plein largeur -->
    @if (selectedSprintId(); as sprintId) {
      @if (selectedSprint(); as sprint) {
        <section class="rounded-xl border border-slate-700/80 bg-slate-900/50 mb-4">
          <header
            class="flex items-center justify-between px-4 py-3 border-b border-slate-700/80 bg-slate-900/80"
          >
            <div class="flex flex-col gap-0.5">
              <div class="flex items-center gap-2">
                <h2 class="text-sm font-semibold text-slate-100">
                  {{ sprint.name }}
                </h2>
              <span
                class="inline-flex items-center rounded-full bg-emerald-600/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-50"
              >
                {{ 'sprints.active' | transloco }}
              </span>
            </div>
            <p class="text-[11px] text-slate-400">
              <!-- Placeholder dates / nombre de tickets, à affiner quand tu auras l’info -->
              {{ 'sprints.header.helper' | transloco : { default: 'Sprint en cours' } }}
            </p>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              class="inline-flex items-center rounded-full border border-slate-600 bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
              (click)="openSprintBoard.emit()"
            >
              {{ 'sprints.view.openBoard' | transloco : { default: 'Ouvrir le tableau' } }}
            </button>
            <button
              type="button"
              class="inline-flex items-center rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-semibold text-slate-900 hover:bg-slate-200 transition-colors"
            >
              {{ 'sprints.complete' | transloco : { default: 'Terminer le sprint' } }}
            </button>
          </div>
        </header>

          <div class="px-4 py-3">
            @if (sprintStore.burndownLoading()) {
              <app-chart-skeleton height="10rem"></app-chart-skeleton>
            } @else if (sprintStore.burndownPoints().length) {
              <app-sprint-burndown [points]="sprintStore.burndownPoints()"></app-sprint-burndown>
            }

          <app-sprint-detail
              class="mt-3"
              [sprintId]="sprintId"
              (closed)="sprintClosed.emit()"
            ></app-sprint-detail>
          </div>
        </section>
      }
    }

    <!-- Bloc BACKLOG (bas), plein largeur, aligné avec le sprint -->
    <section class="rounded-xl border border-slate-700/80 bg-slate-900/40">
      <header class="px-4 py-3 border-b border-slate-700/80 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Backlog
          </span>
        </div>
      </header>

      <div class="px-4 pb-4 pt-2">
        <app-project-backlog [projectId]="projectId()"></app-project-backlog>
      </div>
    </section>
  `,
})
export class ProjectDashboardBacklogViewComponent {
  projectId = input.required<string>();
  selectedSprintId = input<string | null>(null);
  selectedSprint = input<SprintSummary | null>(null);

  openEpicModal = output<void>();
  openSprintBoard = output<void>();
  sprintClosed = output<void>();

  protected readonly sprintStore = inject(SprintStore);
  protected readonly epicStore = inject(EpicStore);
}

