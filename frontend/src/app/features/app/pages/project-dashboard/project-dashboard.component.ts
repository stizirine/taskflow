import { Component, OnInit, computed, effect, inject, input, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@ngneat/transloco';

import { ProjectStore } from '@core/projects/project.store';
import { SprintStore } from '@core/sprints/sprint.store';
import { SprintStatus } from '@core/sprints/sprint.models';
import { EpicStore } from '@core/epics/epic.store';
import { MemberStore } from '@core/members/member.store';
import { ModalComponent } from '@shared/ui/modal/modal.component';
import { SprintBoardComponent } from '@features/app/components/sprint-board/sprint-board.component';
import { ProjectDashboardHeaderComponent } from './project-dashboard-header.component';
import { ProjectBacklogJiraPageComponent } from './project-backlog-jira-page.component';
import { ProjectDashboardReportsComponent } from './project-dashboard-reports.component';
import { TicketDetailComponent } from '../ticket-detail/ticket-detail.component';
import { SkeletonComponent } from '@shared/ui/skeleton/skeleton.component';

@Component({
  selector: 'app-project-dashboard-page',
  standalone: true,
  imports: [
    TranslocoPipe,
    ReactiveFormsModule,
    ProjectDashboardHeaderComponent,
    ProjectBacklogJiraPageComponent,
    ModalComponent,
    SprintBoardComponent,
    ProjectDashboardReportsComponent,
    TicketDetailComponent,
    SkeletonComponent,
  ],
  template: `
    <div class="flex-1">
      @if (project(); as project) {
        <app-project-dashboard-header
          [project]="project"
          [view]="projectView()"
          (viewChange)="projectView.set($event)"
          (createIssue)="onCreateIssue()"
          (toggleArchive)="onToggleArchive()"
        ></app-project-dashboard-header>

        <!-- Vues autres que Backlog : pleine largeur -->
        @if (projectView() === 'backlog') {
          <app-project-backlog-jira-page
            [projectId]="projectId()"
            (createEpicRequested)="openEpicModal()"
          ></app-project-backlog-jira-page>
        } @else if (projectView() === 'board') {
          <div class="space-y-4">
            @if (selectedSprintId && selectedSprint(); as sprint) {
              <section class="rounded-xl border border-slate-700/80 bg-slate-900/50 px-4 py-3">
                <div class="flex items-center justify-between mb-3">
                  <div>
                    <p class="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      {{ 'sprints.active' | transloco }}
                    </p>
                    <p class="text-sm font-semibold text-slate-100">
                      {{ sprint.name }}
                    </p>
                  </div>
                  <button
                    type="button"
                    class="inline-flex items-center rounded-full border border-slate-600 px-3 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
                    (click)="openSprintFullView()"
                    >
                      {{ 'sprints.view.openBoard' | transloco }}
                    </button>
                </div>
                <app-sprint-board
                  [sprintId]="sprint.id"
                  (ticketSelected)="onTicketSelected($event)"
                ></app-sprint-board>
              </section>
            } @else {
              <section class="rounded-xl border border-dashed border-slate-700/80 bg-slate-900/40 px-4 py-3">
                <p class="text-xs text-slate-400">
                  {{ 'projects.board.noSprint' | transloco }}
                </p>
              </section>
            }
          </div>
        } @else if (projectView() === 'reports') {
          <div class="space-y-4">
            <app-project-dashboard-reports [projectId]="projectId()"></app-project-dashboard-reports>
          </div>
        } @else if (projectView() === 'timeline') {
          <section class="rounded-xl border border-dashed border-slate-700/80 bg-slate-900/40 px-4 py-3">
            <p class="text-xs text-slate-400">
              Vue Timeline / Objectifs à venir.
            </p>
          </section>
        }

        @if (isEpicModalOpen) {
          <app-modal
            [title]="'epics.create' | transloco"
            (closed)="closeEpicModal()"
          >
            <form
              [formGroup]="epicForm"
              (ngSubmit)="createEpic(projectId())"
              class="space-y-3"
            >
                <div class="space-y-1">
                  <label class="block text-xs font-medium text-slate-200">
                    {{ 'epics.name' | transloco }}
                  </label>
                  <input
                    type="text"
                    formControlName="name"
                    class="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
                  />
                </div>

                <div class="space-y-1">
                  <label class="block text-xs font-medium text-slate-200">
                    {{ 'epics.description' | transloco }}
                  </label>
                  <textarea
                    rows="3"
                    formControlName="description"
                    class="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
                  ></textarea>
                </div>

              <div class="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  class="rounded-xl border border-slate-600 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
                  (click)="closeEpicModal()"
                >
                  {{ 'common.cancel' | transloco }}
                </button>
                <button
                  type="submit"
                  class="rounded-xl bg-amber-400 px-4 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-300 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  [disabled]="epicForm.invalid || epicStore.creating()"
                >
                  {{ 'common.save' | transloco }}
                </button>
              </div>
            </form>
          </app-modal>
        }

      } @else {
        <div class="space-y-4 py-4">
          <!-- Skeleton titre / header -->
          <app-skeleton width="40%" height="1.75rem"></app-skeleton>

          <!-- Skeleton barre d'actions -->
          <app-skeleton width="60%" height="2.25rem"></app-skeleton>

          <!-- Skeleton zone principale -->
          <div class="space-y-2">
            <app-skeleton height="10rem"></app-skeleton>
            <app-skeleton height="4rem"></app-skeleton>
          </div>
        </div>
      }

      <!-- Ticket Detail Modal -->
      @if (selectedTicketId(); as ticketId) {
        <div
          class="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/80 backdrop-blur-sm overflow-y-auto py-8"
          (click)="onBackdropClick($event)"
        >
          <div
            class="relative w-full max-w-4xl mx-4 animate-slide-up"
            (click)="$event.stopPropagation()"
          >
            <app-ticket-detail
              [ticketId]="ticketId"
              (closed)="onTicketClosed()"
            ></app-ticket-detail>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    .animate-slide-up {
      animation: slideUp 0.2s ease-out;
    }
  `],
})
export class ProjectDashboardComponent implements OnInit {
  projectId = input.required<string>();

  protected readonly store = inject(ProjectStore);
  protected readonly sprintStore = inject(SprintStore);
  protected readonly epicStore = inject(EpicStore);
  private readonly memberStore = inject(MemberStore);
  protected readonly SprintStatus = SprintStatus;
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  protected selectedSprintId: string | null = null;
  protected epicForm!: FormGroup;
  protected isEpicModalOpen = false;
  protected readonly projectView = signal<'backlog' | 'timeline' | 'board' | 'reports'>('board');
  protected readonly selectedTicketId = signal<string | null>(null);

  protected readonly project = computed(() => {
    const pid = this.projectId();
    if (!pid) return null;
    return this.store.projects().find((p) => p.id === pid) ?? null;
  });

  private readonly loadProjectDataEffect = effect(() => {
    const pid = this.projectId();
    if (!pid) return;
    this.sprintStore.loadSprints({ projectId: pid });
    this.epicStore.loadEpics(pid);
    this.sprintStore.loadVelocity(pid);
  });

  protected readonly selectedSprint = computed(() => {
    if (!this.selectedSprintId) {
      return null;
    }
    return this.sprintStore.sprints().find((s) => s.id === this.selectedSprintId) ?? null;
  });

  // Auto-sélectionne un sprint (actif si possible) pour afficher le tableau Kanban
  private readonly autoSelectSprintEffect = effect(() => {
    const view = this.projectView();
    if ((view !== 'backlog' && view !== 'board') || this.selectedSprintId) {
      return;
    }
    const sprints = this.sprintStore.sprints();
    if (!sprints.length) {
      return;
    }
    const active =
      sprints.find((s) => s.status === SprintStatus.ACTIVE) ??
      sprints[0];
    if (!active) {
      return;
    }
    this.selectedSprintId = active.id;
    this.sprintStore.loadBurndown(active.id);
  });

  ngOnInit(): void {
    if (!this.store.hasProjects()) {
      this.store.loadProjects();
    }

    this.epicForm = this.fb.group({
      name: ['', [Validators.required]],
      description: [''],
    });
  }

  protected createSprint(projectId: string): void {
    this.sprintStore.createSprint({
      projectId,
      payload: {},
    });
  }

  protected selectSprint(sprintId: string): void {
    this.selectedSprintId = sprintId;
    this.sprintStore.loadBurndown(sprintId);
  }

  protected openSprintFullView(): void {
    const pid = this.projectId();
    if (!pid || !this.selectedSprintId) {
      return;
    }
    this.router.navigate(['/app', 'projects', pid, 'sprints', this.selectedSprintId]);
  }

  protected onSprintClosed(): void {
    this.selectedSprintId = null;
  }

  protected openEpicModal(): void {
    this.epicForm.reset({
      name: '',
      description: '',
    });
    this.isEpicModalOpen = true;
  }

  protected closeEpicModal(): void {
    this.isEpicModalOpen = false;
  }

  protected createEpic(projectId: string): void {
    if (this.epicForm.invalid) {
      return;
    }
    const { name, description } = this.epicForm.value;
    this.epicStore.createEpic({
      projectId,
      payload: {
        name: (name as string).trim(),
        description: (description as string) || null,
      },
    });
    this.closeEpicModal();
  }

  protected onCreateIssue(): void {
    // TODO: ouvrir le modal / la page de création de ticket quand elle sera disponible
  }

  protected onToggleArchive(): void {
    const proj = this.project();
    if (!proj) return;
    if (proj.is_archived) {
      this.store.unarchiveProject(proj.id);
    } else {
      this.store.archiveProject(proj.id);
    }
  }

  private readonly loadMembersEffect = effect(() => {
    const pid = this.projectId();
    if (!pid) return;
    this.memberStore.loadByProject(pid);
  });

  protected onTicketSelected(ticketId: string): void {
    this.selectedTicketId.set(ticketId);
  }

  protected onTicketClosed(): void {
    this.selectedTicketId.set(null);
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.onTicketClosed();
    }
  }
}

