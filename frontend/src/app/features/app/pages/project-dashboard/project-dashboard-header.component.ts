import { Component, inject, input, output, computed } from '@angular/core';
import { TranslocoPipe } from '@ngneat/transloco';

import { OrganizationStore } from '@core/organizations/organization.store';
import { TeamStore } from '@core/teams/team.store';

type ProjectView = 'backlog' | 'timeline' | 'board' | 'reports';

interface ProjectSummary {
  id: string;
  name: string;
  key: string;
  description?: string | null;
  org_id?: string | null;
  team_id?: string | null;
  is_archived?: boolean;
}

@Component({
  selector: 'app-project-dashboard-header',
  standalone: true,
  imports: [TranslocoPipe],
  template: `
    <div class="mb-6">
      <div class="flex items-center justify-between mb-3">
        <div>
          <h1 class="text-3xl font-bold tracking-tight mb-1">
            @switch (view()) {
              @case ('backlog') {
                Backlog
              }
              @case ('board') {
                Kanban Board
              }
              @case ('reports') {
                {{ 'projects.reportsTitle' | transloco : { default: 'Rapports' } }}
              }
              @default {
                {{ 'projects.objectivesTitle' | transloco : { default: 'Objectifs' } }}
              }
            }
          </h1>
          <p class="text-slate-400 mb-0 text-sm">
            {{ 'projects.dashboardHelper' | transloco }}
          </p>
        </div>

        <div class="flex items-center gap-2">
          @if (project()?.is_archived) {
            <button
              type="button"
              class="inline-flex items-center rounded-xl border border-emerald-600 px-4 py-2 text-xs font-semibold text-emerald-400 hover:bg-emerald-900/30 transition-colors"
              (click)="toggleArchive.emit()"
            >
              {{ 'projects.unarchive' | transloco : { default: 'Désarchiver' } }}
            </button>
          } @else {
            <button
              type="button"
              class="inline-flex items-center rounded-xl border border-slate-600 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
              (click)="toggleArchive.emit()"
            >
              {{ 'projects.archive' | transloco : { default: 'Archiver' } }}
            </button>
            <button
              type="button"
              class="inline-flex items-center rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
              (click)="createIssue.emit()"
            >
              {{ 'issues.create' | transloco : { default: 'Créer un ticket' } }}
            </button>
          }
        </div>
      </div>

      @if (project(); as proj) {
        <div class="rounded-xl border border-slate-700/80 bg-slate-900/50 px-6 py-5 mb-4">
          <div class="flex items-center gap-2 mb-1">
            @if (proj.is_archived) {
              <span class="inline-flex items-center rounded-full bg-amber-900/50 border border-amber-700/50 px-2.5 py-0.5 text-[10px] font-medium text-amber-300">
                {{ 'projects.archivedBadge' | transloco : { default: 'Archivé' } }}
              </span>
            }
            @if (orgName()) {
              <span class="inline-flex items-center rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-medium text-slate-300">
                {{ orgName() }}
              </span>
            }
            @if (teamName()) {
              <span class="inline-flex items-center rounded-full bg-emerald-900/50 border border-emerald-700/50 px-2.5 py-0.5 text-[10px] font-medium text-emerald-300">
                {{ teamName() }}
              </span>
            }
          </div>
          <p class="text-sm font-semibold text-slate-100">
            {{ proj.name }}
            <span class="text-xs text-slate-400">({{ proj.key }})</span>
          </p>
          @if (proj.description) {
            <p class="text-xs text-slate-400 mt-1">
              {{ proj.description }}
            </p>
          }
        </div>
      }

      <div class="flex items-center justify-between">
        <div class="flex items-end gap-1 text-xs font-medium">
          <button
            type="button"
            class="px-4 py-2 border-b-2"
            [class.border-emerald-400]="view() === 'board'"
            [class.border-transparent]="view() !== 'board'"
            [class.text-slate-50]="view() === 'board'"
            [class.text-slate-400]="view() !== 'board'"
            (click)="onViewClick('board')"
          >
            Tableau
          </button>
          <button
            type="button"
            class="px-4 py-2 border-b-2"
            [class.border-emerald-400]="view() === 'backlog'"
            [class.border-transparent]="view() !== 'backlog'"
            [class.text-slate-50]="view() === 'backlog'"
            [class.text-slate-400]="view() !== 'backlog'"
            (click)="onViewClick('backlog')"
          >
            Backlog
          </button>
          <button
            type="button"
            class="px-4 py-2 border-b-2"
            [class.border-emerald-400]="view() === 'reports'"
            [class.border-transparent]="view() !== 'reports'"
            [class.text-slate-50]="view() === 'reports'"
            [class.text-slate-400]="view() !== 'reports'"
            (click)="onViewClick('reports')"
          >
            Rapports
          </button>
          <button
            type="button"
            class="px-4 py-2 border-b-2"
            [class.border-emerald-400]="view() === 'timeline'"
            [class.border-transparent]="view() !== 'timeline'"
            [class.text-slate-50]="view() === 'timeline'"
            [class.text-slate-400]="view() !== 'timeline'"
            (click)="onViewClick('timeline')"
          >
            Objectifs
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ProjectDashboardHeaderComponent {
  private readonly orgStore = inject(OrganizationStore);
  private readonly teamStore = inject(TeamStore);

  project = input<ProjectSummary | null>(null);
  view = input<ProjectView>('backlog');

  viewChange = output<ProjectView>();
  createIssue = output<void>();
  toggleArchive = output<void>();

  protected readonly orgName = computed(() => {
    const orgId = this.project()?.org_id;
    if (!orgId) return null;
    return this.orgStore.organizations().find((o) => o.id === orgId)?.name ?? null;
  });

  protected readonly teamName = computed(() => {
    const teamId = this.project()?.team_id;
    if (!teamId) return null;
    return this.teamStore.teams().find((t) => t.id === teamId)?.name ?? null;
  });

  onViewClick(newView: ProjectView): void {
    if (this.view() === newView) {
      return;
    }
    this.viewChange.emit(newView);
  }
}

