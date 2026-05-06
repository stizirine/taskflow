import { Component, OnInit, computed, effect, inject, input, signal } from '@angular/core';
import { TranslocoPipe } from '@ngneat/transloco';

import { SprintStore } from '@core/sprints/sprint.store';
import { ProjectStore } from '@core/projects/project.store';
import { MemberStore } from '@core/members/member.store';
import { SprintBoardComponent } from '@features/app/components/sprint-board/sprint-board.component';
import { SprintBurndownComponent } from '@features/app/components/sprint-burndown/sprint-burndown.component';
import { SprintVelocityComponent } from '@features/app/components/sprint-velocity/sprint-velocity.component';
import { TicketDetailComponent } from '../ticket-detail/ticket-detail.component';
import { TicketStore } from '@core/tickets/ticket.store';

@Component({
  selector: 'app-sprint-board-page',
  standalone: true,
  imports: [TranslocoPipe, SprintBoardComponent, SprintBurndownComponent, TicketDetailComponent],
  template: `
    <div class="flex flex-col h-full bg-slate-950/95">
      <header class="flex items-center justify-between px-6 py-4 border-b border-slate-800/80">
        <div>
          <p class="text-[11px] text-slate-500 mb-1">
            {{ 'projects.title' | transloco }} ·
            <span class="text-slate-300">
              {{ projectName() || ('projects.untitled' | transloco) }}
            </span>
          </p>
          <h1 class="text-2xl md:text-3xl font-semibold tracking-tight text-slate-50">
            {{ sprintName() || ('sprints.title' | transloco) }}
          </h1>
        </div>
        <div class="flex items-center gap-3">
          <div class="hidden md:flex -space-x-2">
            <div class="h-7 w-7 rounded-full bg-slate-700 border border-slate-900 text-[10px] flex items-center justify-center text-slate-200">
              JM
            </div>
            <div class="h-7 w-7 rounded-full bg-emerald-600 border border-slate-900 text-[10px] flex items-center justify-center text-slate-950">
              AK
            </div>
            <div class="h-7 w-7 rounded-full bg-slate-800 border border-slate-900 text-[10px] flex items-center justify-center text-slate-200">
              +3
            </div>
          </div>
          <button
            type="button"
            class="inline-flex items-center rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-500 transition-colors"
          >
            {{ 'sprints.actions.complete' | transloco: { default: 'Terminer le sprint' } }}
          </button>
        </div>
      </header>

      <nav class="px-6 border-b border-slate-900/80 bg-slate-950">
        <ul class="-mb-px flex gap-6 text-xs font-medium text-slate-400">
          <li>
            <button
              type="button"
              class="pb-3 border-b-2"
              [class.border-amber-400]="tab() === 'board'"
              [class.text-slate-100]="tab() === 'board'"
              [class.border-transparent]="tab() !== 'board'"
              (click)="tab.set('board')"
            >
              {{ 'sprints.view.board' | transloco: { default: 'Tableau' } }}
            </button>
          </li>
          <li>
            <button
              type="button"
              class="pb-3 border-b-2"
              [class.border-amber-400]="tab() === 'backlog'"
              [class.text-slate-100]="tab() === 'backlog'"
              [class.border-transparent]="tab() !== 'backlog'"
              (click)="tab.set('backlog')"
            >
              {{ 'backlog.title' | transloco }}
            </button>
          </li>
          <li>
            <button
              type="button"
              class="pb-3 border-b-2"
              [class.border-amber-400]="tab() === 'reports'"
              [class.text-slate-100]="tab() === 'reports'"
              [class.border-transparent]="tab() !== 'reports'"
              (click)="tab.set('reports')"
            >
              {{ 'sprints.view.reports' | transloco: { default: 'Rapports' } }}
            </button>
          </li>
          <li>
            <button
              type="button"
              class="pb-3 border-b-2"
              [class.border-amber-400]="tab() === 'goals'"
              [class.text-slate-100]="tab() === 'goals'"
              [class.border-transparent]="tab() !== 'goals'"
              (click)="tab.set('goals')"
            >
              {{ 'sprints.view.goals' | transloco: { default: 'Objectifs' } }}
            </button>
          </li>
        </ul>
      </nav>

      <main class="flex-1 overflow-auto px-4 md:px-6 py-4">
        @if (tab() === 'board') {
          <div class="max-w-6xl mx-auto">
            <app-sprint-board
              [sprintId]="sprintId()!"
              (ticketSelected)="onTicketSelected($event)"
            ></app-sprint-board>
          </div>
        } @else if (tab() === 'reports') {
          <div class="max-w-3xl mx-auto">
            <app-sprint-burndown [points]="sprintStore.burndownPoints()"></app-sprint-burndown>
          </div>
        } @else if (tab() === 'goals') {
          <section class="max-w-xl mx-auto rounded-xl border border-slate-700/80 bg-slate-900/60 px-5 py-4">
            <h2 class="text-sm font-semibold text-slate-100 mb-2">
              {{ 'sprints.fields.goal' | transloco }}
            </h2>
            <p class="text-sm text-slate-300 whitespace-pre-line">
              {{
                sprintGoal()
                  || ('sprints.goal.empty'
                      | transloco: { default: 'Aucun objectif défini pour ce sprint.' })
              }}
            </p>
          </section>
        } @else if (tab() === 'backlog') {
          <p class="text-xs text-slate-400 max-w-xl mx-auto">
            {{
              'backlog.sprintViewPlaceholder'
                | transloco: { default: 'Vue backlog spécifique au sprint à venir.' }
            }}
          </p>
        }
      </main>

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
export class SprintBoardPageComponent implements OnInit {
  projectId = input.required<string>();
  sprintId = input.required<string>();

  protected readonly sprintStore = inject(SprintStore);
  private readonly projectStore = inject(ProjectStore);
  private readonly memberStore = inject(MemberStore);

  readonly tab = signal<'board' | 'backlog' | 'reports' | 'goals'>('board');
  readonly selectedTicketId = signal<string | null>(null);

  readonly sprintName = computed(() => {
    const id = this.sprintId();
    if (!id) return null;
    return this.sprintStore.sprints().find((s) => s.id === id)?.name ?? null;
  });

  readonly sprintGoal = computed(() => {
    const id = this.sprintId();
    if (!id) return null;
    return this.sprintStore.sprints().find((s) => s.id === id)?.goal ?? null;
  });

  readonly projectName = computed(() => {
    const projectId = this.projectId();
    if (!projectId) return null;
    return this.projectStore.projects().find((p) => p.id === projectId)?.name ?? null;
  });

  private readonly loadProjectDataEffect = effect(() => {
    const pid = this.projectId();
    if (!pid) return;
    this.sprintStore.loadSprints({ projectId: pid });
    this.sprintStore.loadVelocity(pid);
  });

  private readonly loadSprintDataEffect = effect(() => {
    const sid = this.sprintId();
    if (!sid) return;
    this.sprintStore.loadBurndown(sid);
  });

  ngOnInit(): void {
    if (!this.projectStore.hasProjects()) {
      this.projectStore.loadProjects();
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

