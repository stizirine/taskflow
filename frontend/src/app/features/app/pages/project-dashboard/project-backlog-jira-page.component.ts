import { Component, OnInit, computed, effect, inject, input, output, signal } from '@angular/core';
import { CdkDragDrop, CdkDropList, CdkDrag, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoPipe } from '@ngneat/transloco';
import { Router } from '@angular/router';

import { SprintStore } from '@core/sprints/sprint.store';
import { Sprint, SprintStatus } from '@core/sprints/sprint.models';
import { TicketStore } from '@core/tickets/ticket.store';
import { TicketService } from '@core/tickets/ticket.service';
import { Ticket } from '@core/tickets/ticket.models';
import { forkJoin, of } from 'rxjs';
import { ModalComponent } from '@shared/ui/modal/modal.component';
import { BoardListComponent } from './board-list.component';
import { TicketDetailComponent } from '../ticket-detail/ticket-detail.component';
import { EpicListComponent } from '@features/app/components/epic-list/epic-list.component';
import { TicketFiltersComponent, TicketFilters } from '@features/app/components/ticket-filters/ticket-filters.component';
import { ListItemSkeletonComponent } from '@shared/ui/skeleton/list-item-skeleton.component';

@Component({
  selector: 'app-project-backlog-jira-page',
  standalone: true,
  imports: [CdkDropList, CdkDrag, ReactiveFormsModule, TranslocoPipe, ModalComponent, BoardListComponent, TicketDetailComponent, EpicListComponent, TicketFiltersComponent, ListItemSkeletonComponent],
  template: `
    <div class="space-y-6">
      <!-- Barre de filtres -->
      <app-ticket-filters (filtersChanged)="onFiltersChanged($event)"></app-ticket-filters>

      <!-- Bloc Sprint actif -->
      @if (activeSprint(); as sprint) {
        <app-board-list
          [title]="'Sprint ' + sprint.name"
          [badge]="'sprints.active' | transloco"
          [badgeClass]="'bg-emerald-600/80 text-slate-50'"
          [subtitle]="formatSprintDates(sprint) + ' · ' + sprintTicketsMutable().length + ' ' + ('tickets.list.count' | transloco)"
          [collapsible]="true"
        >
          <div app-board-list-actions class="flex items-center gap-2">
            <button
              type="button"
              class="inline-flex items-center rounded-full border border-slate-600 px-3 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
              (click)="onEditSprint(sprint)"
            >
              {{ 'common.edit' | transloco }}
            </button>
            <button
              type="button"
              class="inline-flex items-center rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-semibold text-slate-900 hover:bg-slate-200 transition-colors"
              (click)="onCompleteSprint(sprint.id)"
            >
              {{ 'sprints.complete' | transloco : { default: 'Terminer le sprint' } }}
            </button>
          </div>

          <ul
            cdkDropList
            [cdkDropListData]="sprintTicketsMutable()"
            [cdkDropListConnectedTo]="allDropListIds()"
            id="sprint-list"
            class="divide-y divide-slate-800/80 min-h-[48px]"
            (cdkDropListDropped)="onDrop($event)"
          >
            @if (sprintTicketsLoading()) {
              <li class="px-2 py-2">
                <app-list-item-skeleton [items]="2" [compact]="true"></app-list-item-skeleton>
              </li>
            } @else if (!sprintTicketsMutable().length) {
              <li class="px-2 py-2 text-xs text-slate-400">
                {{ 'sprints.empty' | transloco : { default: 'Aucun ticket dans ce sprint.' } }}
              </li>
            } @else {
              @for (ticket of sprintTicketsMutable(); track ticket.id) {
                <li
                  cdkDrag
                  [cdkDragData]="ticket"
                  class="flex items-center gap-3 px-2 py-2 hover:bg-slate-900/80 transition-colors cursor-grab rounded-lg"
                  (click)="selectTicket(ticket.id)"
                >
                  <div class="w-5 flex justify-center">
                    <span class="text-slate-400 text-[11px]">
                      {{ 'tickets.type.' + ticket.type | transloco }}
                    </span>
                  </div>

                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2">
                      <span class="font-mono text-[11px] text-slate-500">
                        {{ ticket.key }}
                      </span>
                      <p class="truncate text-sm text-slate-100">
                        {{ ticket.title }}
                      </p>
                    </div>
                  </div>

                  <div class="flex items-center gap-2 text-[11px] text-slate-400">
                    <span class="px-1.5 py-0.5 rounded-full bg-slate-800/80">
                      {{ 'tickets.priority.' + ticket.priority | transloco }}
                    </span>
                    @if (ticket.story_points !== null) {
                      <span class="px-1.5 py-0.5 rounded-full bg-slate-800/80">
                        {{ ticket.story_points }} SP
                      </span>
                    }
                  </div>

                  <div class="h-6 w-6 rounded-full bg-slate-600/80 text-[10px] flex items-center justify-center text-slate-100">
                    ⋮⋮
                  </div>
                </li>
              }
            }
          </ul>
        </app-board-list>
      }

      <!-- Blocs Sprints planifiés -->
      @for (sprint of plannedSprints(); track sprint.id; let idx = $index) {
        <app-board-list
          [title]="'Sprint ' + sprint.name"
          [badge]="'sprints.planned' | transloco"
          [badgeClass]="'bg-slate-600/80 text-slate-200'"
          [subtitle]="formatSprintDates(sprint) + (getPlannedSprintTickets(sprint.id).length ? ' · ' + getPlannedSprintTickets(sprint.id).length + ' tickets' : '')"
          [collapsible]="true"
        >
          <div app-board-list-actions class="flex items-center gap-2">
            <button
              type="button"
              class="inline-flex items-center rounded-full border border-slate-600 px-3 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
              (click)="onEditSprint(sprint)"
            >
              {{ 'common.edit' | transloco }}
            </button>
            @if (!activeSprint()) {
              <button
                type="button"
                class="inline-flex items-center rounded-full bg-emerald-500 px-3 py-1.5 text-[11px] font-semibold text-slate-900 hover:bg-emerald-400 transition-colors"
                (click)="onStartSprint(sprint.id)"
              >
                {{ 'sprints.start' | transloco : { default: 'Démarrer le sprint' } }}
              </button>
            }
          </div>

          <ul
            cdkDropList
            [cdkDropListData]="getPlannedSprintTickets(sprint.id)"
            [cdkDropListConnectedTo]="allDropListIds()"
            [id]="'planned-sprint-' + sprint.id"
            class="divide-y divide-slate-800/80 min-h-[48px]"
            (cdkDropListDropped)="onDropToPlannedSprint($event, sprint.id)"
          >
            @if (!getPlannedSprintTickets(sprint.id).length) {
              <li class="px-2 py-2 text-xs text-slate-400">
                {{ 'sprints.plannedHelper' | transloco : { default: 'Glissez des tickets depuis le backlog.' } }}
              </li>
            } @else {
              @for (ticket of getPlannedSprintTickets(sprint.id); track ticket.id) {
                <li
                  cdkDrag
                  [cdkDragData]="ticket"
                  class="flex items-center gap-3 px-2 py-2 hover:bg-slate-900/80 transition-colors cursor-grab rounded-lg"
                  (click)="selectTicket(ticket.id)"
                >
                  <div class="w-5 flex justify-center">
                    <span class="text-slate-400 text-[11px]">
                      {{ 'tickets.type.' + ticket.type | transloco }}
                    </span>
                  </div>

                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2">
                      <span class="font-mono text-[11px] text-slate-500">
                        {{ ticket.key }}
                      </span>
                      <p class="truncate text-sm text-slate-100">
                        {{ ticket.title }}
                      </p>
                    </div>
                  </div>

                  <div class="flex items-center gap-2 text-[11px] text-slate-400">
                    <span class="px-1.5 py-0.5 rounded-full bg-slate-800/80">
                      {{ 'tickets.priority.' + ticket.priority | transloco }}
                    </span>
                    @if (ticket.story_points !== null) {
                      <span class="px-1.5 py-0.5 rounded-full bg-slate-800/80">
                        {{ ticket.story_points }} SP
                      </span>
                    }
                  </div>

                  <div class="h-6 w-6 rounded-full bg-slate-600/80 text-[10px] flex items-center justify-center text-slate-100">
                    ⋮⋮
                  </div>
                </li>
              }
            }
          </ul>
        </app-board-list>
      }

      <!-- Bloc BACKLOG : board-list générique + bouton Créer un sprint -->
      <app-board-list
        [title]="'backlog.title' | transloco"
        [subtitle]="backlogTicketsMutable().length + ' ' + ('tickets.list.count' | transloco)"
        [collapsible]="true"
      >
        <div app-board-list-actions class="flex items-center gap-2">
          <button
            type="button"
            class="inline-flex items-center rounded-full border border-slate-600 bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
            (click)="onCreateTicket()"
          >
            {{ 'backlog.quickCreateSubmit' | transloco : { default: 'Créer un ticket' } }}
          </button>
          <button
            type="button"
            class="inline-flex items-center rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-semibold text-slate-900 hover:bg-slate-200 transition-colors"
            (click)="onCreateSprint()"
          >
            {{ 'sprints.create' | transloco }}
          </button>
        </div>

        <ul
          cdkDropList
          [cdkDropListData]="backlogTicketsMutable()"
          [cdkDropListConnectedTo]="allDropListIds()"
          id="backlog-list"
          class="divide-y divide-slate-800/80 min-h-[48px]"
          (cdkDropListDropped)="onDrop($event)"
        >
          @if (backlogTicketsLoading()) {
            <li class="px-2 py-2">
              <app-list-item-skeleton [items]="3" [compact]="true"></app-list-item-skeleton>
            </li>
          } @else if (!backlogTicketsMutable().length) {
            <li class="px-2 py-2 text-xs text-slate-400">
              {{ 'backlog.empty' | transloco }}
            </li>
          } @else {
            @for (ticket of backlogTicketsMutable(); track ticket.id) {
              <li
                cdkDrag
                [cdkDragData]="ticket"
                class="flex items-center gap-3 px-2 py-2 hover:bg-slate-900/80 transition-colors cursor-grab rounded-lg"
                (click)="selectTicket(ticket.id)"
              >
                <div class="w-5 flex justify-center">
                  <span class="text-slate-400 text-[11px]">
                    {{ 'tickets.type.' + ticket.type | transloco }}
                  </span>
                </div>

                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2">
                    <span class="font-mono text-[11px] text-slate-500">
                      {{ ticket.key }}
                    </span>
                    <p class="truncate text-sm text-slate-100">
                      {{ ticket.title }}
                    </p>
                  </div>
                </div>

                <div class="flex items-center gap-2 text-[11px] text-slate-400">
                  <span class="px-1.5 py-0.5 rounded-full bg-slate-800/80">
                    {{ 'tickets.priority.' + ticket.priority | transloco }}
                  </span>
                  @if (ticket.story_points !== null) {
                    <span class="px-1.5 py-0.5 rounded-full bg-slate-800/80">
                      {{ ticket.story_points }} SP
                    </span>
                  }
                </div>

                <div class="h-6 w-6 rounded-full bg-slate-600/80 text-[10px] flex items-center justify-center text-slate-100">
                  ⋮⋮
                </div>
              </li>
            }
          }
        </ul>
      </app-board-list>

      <!-- Epic List -->
      <app-epic-list
        [projectId]="projectId()"
        [selectedEpicId]="selectedEpicId()"
        (createEpic)="onCreateEpic()"
        (epicSelected)="onEpicSelected($event)"
      ></app-epic-list>

      @if (selectedTicketId(); as ticketId) {
        <app-ticket-detail
          [ticketId]="ticketId"
          (closed)="onTicketClosed()"
        ></app-ticket-detail>
      }

      @if (isSprintModalOpen()) {
        <app-modal
          [title]="sprintModalTitle() | transloco"
          (closed)="closeSprintModal()"
        >
          <form
            [formGroup]="sprintForm"
            (ngSubmit)="submitSprintForm()"
            class="space-y-4"
          >
            <div class="space-y-1.5">
              <label class="block text-xs font-medium text-slate-200">
                {{ 'sprints.fields.name' | transloco }}
              </label>
              <input
                type="text"
                formControlName="name"
                class="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
                [placeholder]="'sprints.fields.namePlaceholder' | transloco"
              />
            </div>

            <div class="space-y-1.5">
              <label class="block text-xs font-medium text-slate-200">
                {{ 'sprints.fields.goal' | transloco }}
              </label>
              <textarea
                rows="2"
                formControlName="goal"
                class="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
                [placeholder]="'sprints.fields.goalPlaceholder' | transloco"
              ></textarea>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div class="space-y-1.5">
                <label class="block text-xs font-medium text-slate-200">
                  {{ 'sprints.fields.startDate' | transloco }}
                </label>
                <input
                  type="date"
                  formControlName="start_date"
                  class="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
                />
              </div>

              <div class="space-y-1.5">
                <label class="block text-xs font-medium text-slate-200">
                  {{ 'sprints.fields.endDate' | transloco }}
                </label>
                <input
                  type="date"
                  formControlName="end_date"
                  class="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
                />
              </div>
            </div>

            <div class="flex justify-end gap-2 pt-2">
              <button
                type="button"
                class="rounded-xl border border-slate-600 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
                (click)="closeSprintModal()"
              >
                {{ 'common.cancel' | transloco }}
              </button>
              <button
                type="submit"
                class="rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                [disabled]="sprintForm.invalid || sprintStore.creating()"
              >
                {{ 'common.save' | transloco }}
              </button>
            </div>
          </form>
        </app-modal>
      }

      @if (isCompleteModalOpen()) {
        <app-modal
          [title]="'sprints.completeModal.title' | transloco"
          (closed)="closeCompleteModal()"
        >
          <div class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div class="rounded-xl bg-emerald-900/30 border border-emerald-700/50 p-4 text-center">
                <p class="text-2xl font-bold text-emerald-400">{{ completedTickets().length }}</p>
                <p class="text-xs text-slate-400">{{ 'sprints.completeModal.done' | transloco }}</p>
              </div>
              <div class="rounded-xl bg-amber-900/30 border border-amber-700/50 p-4 text-center">
                <p class="text-2xl font-bold text-amber-400">{{ incompleteTickets().length }}</p>
                <p class="text-xs text-slate-400">{{ 'sprints.completeModal.incomplete' | transloco }}</p>
              </div>
            </div>

            @if (incompleteTickets().length > 0) {
              <div class="space-y-2">
                <p class="text-xs font-medium text-slate-200">
                  {{ 'sprints.completeModal.incompleteQuestion' | transloco }}
                </p>
                <div class="flex flex-col gap-2">
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="incompleteDestination"
                      value="backlog"
                      [checked]="incompleteTicketsDestination() === 'backlog'"
                      (change)="incompleteTicketsDestination.set('backlog')"
                      class="text-amber-400 focus:ring-amber-400"
                    />
                    <span class="text-sm text-slate-200">{{ 'sprints.completeModal.moveToBacklog' | transloco }}</span>
                  </label>
                  @if (nextPlannedSprint(); as nextSprint) {
                    <label class="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="incompleteDestination"
                        value="next"
                        [checked]="incompleteTicketsDestination() === 'next'"
                        (change)="incompleteTicketsDestination.set('next')"
                        class="text-amber-400 focus:ring-amber-400"
                      />
                      <span class="text-sm text-slate-200">
                        {{ 'sprints.completeModal.moveToNext' | transloco : { sprint: nextSprint.name } }}
                      </span>
                    </label>
                  }
                </div>
              </div>
            }

            <div class="flex justify-end gap-2 pt-2">
              <button
                type="button"
                class="rounded-xl border border-slate-600 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
                (click)="closeCompleteModal()"
              >
                {{ 'common.cancel' | transloco }}
              </button>
              <button
                type="button"
                class="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
                (click)="confirmCompleteSprint()"
              >
                {{ 'sprints.complete' | transloco }}
              </button>
            </div>
          </div>
        </app-modal>
      }
    </div>
  `,
})
export class ProjectBacklogJiraPageComponent implements OnInit {
  projectId = input.required<string>();
  createEpicRequested = output<void>();

  protected readonly sprintStore = inject(SprintStore);
  private readonly ticketStore = inject(TicketStore);
  private readonly ticketService = inject(TicketService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  protected readonly selectedTicketId = signal<string | null>(null);
  protected readonly selectedEpicId = signal<string | null>(null);
  protected readonly ticketFilters = signal<TicketFilters>({ search: '', type: null, priority: null });
  protected readonly isSprintModalOpen = signal(false);
  protected readonly editingSprintId = signal<string | null>(null);
  protected readonly isCompleteModalOpen = signal(false);
  protected readonly completingSprintId = signal<string | null>(null);
  protected readonly incompleteTicketsDestination = signal<'backlog' | 'next'>('backlog');
  protected sprintForm!: FormGroup;

  protected readonly isEditMode = computed(() => this.editingSprintId() !== null);
  protected readonly sprintModalTitle = computed(() =>
    this.isEditMode() ? 'sprints.edit' : 'sprints.create'
  );

  protected readonly completedTickets = computed(() =>
    this.sprintTicketsMutable().filter((t) => t.status === 'DONE')
  );
  protected readonly incompleteTickets = computed(() =>
    this.sprintTicketsMutable().filter((t) => t.status !== 'DONE')
  );
  protected readonly nextPlannedSprint = computed(() =>
    this.plannedSprints()[0] ?? null
  );

  protected readonly allDropListIds = computed(() => {
    const ids = ['backlog-list'];
    if (this.activeSprint()) {
      ids.push('sprint-list');
    }
    this.plannedSprints().forEach((s) => ids.push('planned-sprint-' + s.id));
    return ids;
  });

  protected readonly plannedSprintTicketsMap = signal<Map<string, Ticket[]>>(new Map());

  protected readonly activeSprint = computed(() => {
    const sprints = this.sprintStore.sprints();
    return sprints.find((s) => s.status === SprintStatus.ACTIVE) ?? null;
  });

  protected readonly plannedSprints = computed(() => {
    return this.sprintStore.sprints().filter((s) => s.status === SprintStatus.PLANNED);
  });

  protected readonly sprintTicketsLoading = computed(() =>
    this.ticketStore.sprintLoading(),
  );

  protected readonly backlogTicketsLoading = computed(() =>
    this.ticketStore.loading(),
  );

  protected readonly sprintTicketsMutable = signal<Ticket[]>([]);
  protected readonly backlogTicketsMutable = signal<Ticket[]>([]);

  private readonly syncSprintTickets = effect(() => {
    const epicId = this.selectedEpicId();
    const filters = this.ticketFilters();
    let tickets = [...this.ticketStore.sprintTickets()];
    tickets = this.applyFilters(tickets, epicId, filters);
    this.sprintTicketsMutable.set(tickets);
  });

  private readonly syncBacklogTickets = effect(() => {
    const epicId = this.selectedEpicId();
    const filters = this.ticketFilters();
    let tickets = [...this.ticketStore.backlogTickets()];
    tickets = this.applyFilters(tickets, epicId, filters);
    this.backlogTicketsMutable.set(tickets);
  });

  private applyFilters(tickets: Ticket[], epicId: string | null, filters: TicketFilters): Ticket[] {
    let result = tickets;

    if (epicId) {
      result = result.filter((t) => t.epic_id === epicId);
    }

    if (filters.search) {
      const search = filters.search.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(search) ||
          t.key.toLowerCase().includes(search),
      );
    }

    if (filters.type) {
      result = result.filter((t) => t.type === filters.type);
    }

    if (filters.priority) {
      result = result.filter((t) => t.priority === filters.priority);
    }

    return result;
  }

  // Charge automatiquement le backlog dès que le projectId est disponible
  private readonly loadBacklogEffect = effect(() => {
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }
    this.ticketStore.loadBacklog({
      projectId,
      filters: {},
    });
  });

  // Charge automatiquement les tickets du sprint actif dès que les sprints sont disponibles
  private readonly loadSprintTicketsEffect = effect(() => {
    const sprint = this.activeSprint();
    if (!sprint) {
      return;
    }
    this.ticketStore.loadSprintTickets(sprint.id);
  });

  // Charge les tickets des sprints planifiés
  private readonly loadPlannedSprintTicketsEffect = effect(() => {
    const planned = this.plannedSprints();
    if (!planned.length) {
      this.plannedSprintTicketsMap.set(new Map());
      return;
    }

    const requests = planned.map((s) => this.ticketService.listBySprint(s.id));
    forkJoin(requests).subscribe((results) => {
      const map = new Map<string, Ticket[]>();
      planned.forEach((s, i) => {
        map.set(s.id, results[i]);
      });
      this.plannedSprintTicketsMap.set(map);
    });
  });

  ngOnInit(): void {
    this.sprintForm = this.fb.group({
      name: ['', [Validators.required]],
      goal: [''],
      start_date: [''],
      end_date: [''],
    });
  }

  protected onCreateSprint(): void {
    this.editingSprintId.set(null);
    this.sprintForm.reset({
      name: '',
      goal: '',
      start_date: '',
      end_date: '',
    });
    this.isSprintModalOpen.set(true);
  }

  protected onEditSprint(sprint: Sprint): void {
    this.editingSprintId.set(sprint.id);
    this.sprintForm.patchValue({
      name: sprint.name || '',
      goal: sprint.goal || '',
      start_date: sprint.start_date?.split('T')[0] || '',
      end_date: sprint.end_date?.split('T')[0] || '',
    });
    this.isSprintModalOpen.set(true);
  }

  protected closeSprintModal(): void {
    this.isSprintModalOpen.set(false);
    this.editingSprintId.set(null);
  }

  protected submitSprintForm(): void {
    const projectId = this.projectId();
    if (!projectId || this.sprintForm.invalid) {
      return;
    }
    const { name, goal, start_date, end_date } = this.sprintForm.value;
    const payload = {
      name: (name as string).trim() || null,
      goal: (goal as string)?.trim() || null,
      start_date: start_date || null,
      end_date: end_date || null,
    };

    const editingId = this.editingSprintId();
    if (editingId) {
      this.sprintStore.updateSprint({
        sprintId: editingId,
        payload,
      });
    } else {
      this.sprintStore.createSprint({
        projectId,
        payload,
      });
    }
    this.closeSprintModal();
  }

  protected onCreateTicket(): void {
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }
    this.router.navigate(
      ['/app', 'projects', projectId, 'tickets', 'new'],
    );
  }

  protected selectTicket(ticketId: string): void {
    this.selectedTicketId.set(ticketId);
  }

  protected onTicketClosed(): void {
    this.selectedTicketId.set(null);
  }

  protected onStartSprint(sprintId: string): void {
    const today = new Date().toISOString().split('T')[0];
    const twoWeeksLater = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    this.sprintStore.updateSprint({
      sprintId,
      payload: {
        status: SprintStatus.ACTIVE,
        start_date: today,
        end_date: twoWeeksLater,
      },
    });
  }

  protected onCompleteSprint(sprintId: string): void {
    this.completingSprintId.set(sprintId);
    this.incompleteTicketsDestination.set('backlog');
    this.isCompleteModalOpen.set(true);
  }

  protected closeCompleteModal(): void {
    this.isCompleteModalOpen.set(false);
    this.completingSprintId.set(null);
  }

  protected confirmCompleteSprint(): void {
    const sprintId = this.completingSprintId();
    if (!sprintId) return;

    const incomplete = this.incompleteTickets();
    const destination = this.incompleteTicketsDestination();
    const nextSprint = this.nextPlannedSprint();

    incomplete.forEach((ticket) => {
      if (destination === 'backlog') {
        this.ticketStore.moveTicketToSprint(ticket.id, null);
      } else if (destination === 'next' && nextSprint) {
        this.ticketStore.moveTicketToSprint(ticket.id, nextSprint.id);
      }
    });

    this.sprintStore.updateSprint({
      sprintId,
      payload: {
        status: SprintStatus.COMPLETED,
      },
    });

    this.closeCompleteModal();
  }

  protected formatSprintDates(sprint: Sprint): string {
    if (!sprint.start_date && !sprint.end_date) {
      return '';
    }
    const format = (d: string | null) => {
      if (!d) return '?';
      const date = new Date(d);
      return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    };
    return `${format(sprint.start_date)} – ${format(sprint.end_date)}`;
  }

  protected onCreateEpic(): void {
    this.createEpicRequested.emit();
  }

  protected onEpicSelected(epicId: string | null): void {
    this.selectedEpicId.set(epicId);
  }

  protected onFiltersChanged(filters: TicketFilters): void {
    this.ticketFilters.set(filters);
  }

  protected getPlannedSprintTickets(sprintId: string): Ticket[] {
    return this.plannedSprintTicketsMap().get(sprintId) ?? [];
  }

  protected onDrop(event: CdkDragDrop<Ticket[]>): void {
    const ticket = event.item.data as Ticket;
    const toList = event.container.id;

    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );

      const sprint = this.activeSprint();
      let newSprintId: string | null = null;

      if (toList === 'sprint-list') {
        newSprintId = sprint?.id ?? null;
      } else if (toList.startsWith('planned-sprint-')) {
        newSprintId = toList.replace('planned-sprint-', '');
      }

      this.ticketStore.moveTicketToSprint(ticket.id, newSprintId);
    }
  }

  protected onDropToPlannedSprint(event: CdkDragDrop<Ticket[]>, sprintId: string): void {
    const ticket = event.item.data as Ticket;

    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );

      this.ticketStore.moveTicketToSprint(ticket.id, sprintId);
    }
  }
}

