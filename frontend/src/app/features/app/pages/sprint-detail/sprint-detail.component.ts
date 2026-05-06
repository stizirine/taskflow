import { Component, EventEmitter, OnInit, computed, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoPipe } from '@ngneat/transloco';

import { SprintStore } from '@core/sprints/sprint.store';
import { SprintStatus } from '@core/sprints/sprint.models';
import { TicketStore } from '@core/tickets/ticket.store';
import { ListItemSkeletonComponent } from '@shared/ui/skeleton/list-item-skeleton.component';

@Component({
  selector: 'app-sprint-detail',
  standalone: true,
  imports: [TranslocoPipe, ReactiveFormsModule, ListItemSkeletonComponent],
  template: `
    @if (sprint(); as sprint) {
      <section class="rounded-xl border border-slate-700/80 bg-slate-900/50">
        <!-- Header sprint façon Jira -->
        <header
          class="flex items-center justify-between px-4 py-3 border-b border-slate-700/80 bg-slate-900/80"
        >
          <div class="flex flex-col gap-0.5">
            <div class="flex items-center gap-2">
              <h3 class="text-sm font-semibold text-slate-100">
                {{ sprint.name }}
              </h3>
              <span
                class="inline-flex items-center rounded-full bg-emerald-600/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-50"
              >
                {{
                  sprint.status === SprintStatus.ACTIVE
                    ? ('sprints.active' | transloco)
                    : sprint.status === SprintStatus.COMPLETED
                      ? ('sprints.completed' | transloco)
                      : ('sprints.planned' | transloco)
                }}
              </span>
            </div>

            <p class="text-[11px] text-slate-400">
              {{ 'sprints.header.helper' | transloco : { default: 'Sprint en cours' } }}
            </p>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              class="inline-flex items-center rounded-full border border-slate-600 bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
              (click)="onClose()"
            >
              {{ 'common.close' | transloco : { default: 'Fermer' } }}
            </button>
            <button
              type="button"
              class="inline-flex items-center rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-semibold text-slate-900 hover:bg-slate-200 transition-colors"
              (click)="onSubmit()"
            >
              {{ 'sprints.complete' | transloco : { default: 'Terminer le sprint' } }}
            </button>
          </div>
        </header>

        <!-- Liste des tickets du sprint -->
        <div class="px-4 py-3">
          @if (ticketsLoading()) {
            <app-list-item-skeleton [items]="3" [compact]="true"></app-list-item-skeleton>
          } @else if (!tickets().length) {
            <p class="text-xs text-slate-400">
              {{ 'sprints.empty' | transloco : { default: 'Aucun ticket dans ce sprint.' } }}
            </p>
          } @else {
            <ul class="divide-y divide-slate-800/80">
              @for (ticket of tickets(); track ticket.id) {
                <li
                  class="flex items-center gap-3 px-2 py-2 hover:bg-slate-900/80 transition-colors cursor-pointer"
                >
                  <!-- Colonne type -->
                  <div class="w-5 flex justify-center">
                    <span class="text-slate-400 text-[11px]">
                      {{ 'tickets.type.' + ticket.type | transloco }}
                    </span>
                  </div>

                  <!-- Clé + titre -->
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

                  <!-- Priorité / points -->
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

                  <!-- Avatar placeholder -->
                  <div class="h-6 w-6 rounded-full bg-slate-600/80 text-[10px] flex items-center justify-center text-slate-100">
                    ??
                  </div>
                </li>
              }
            </ul>
          }
        </div>
      </section>
    }
  `,
})
export class SprintDetailComponent implements OnInit {
  sprintId = input.required<string>();
  closed = output<void>();

  protected readonly store = inject(SprintStore);
  protected readonly SprintStatus = SprintStatus;
  private readonly fb = inject(FormBuilder);
  protected readonly ticketStore = inject(TicketStore);

  protected form!: FormGroup;

  protected readonly sprint = computed(() =>
    this.store.sprints().find((s) => s.id === this.sprintId()) ?? null,
  );

  protected readonly viewMode = signal<'board' | 'details' | 'burndown'>('board');

  protected readonly tickets = computed(() => this.ticketStore.sprintTickets());
  protected readonly ticketsLoading = computed(() => this.ticketStore.sprintLoading());

  private readonly sprintEffect = effect(() => {
    const id = this.sprintId();
    if (!id || !this.form) {
      return;
    }
    this.patchFormFromSprint();
    this.loadTickets();
  });

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', [Validators.required]],
      goal: [''],
      status: [SprintStatus.PLANNED, [Validators.required]],
      start_date: [''],
      end_date: [''],
    });
    this.patchFormFromSprint();
    this.loadTickets();
  }

  protected onSubmit(): void {
    const sprint = this.sprint();
    if (!sprint || this.form.invalid) {
      return;
    }
    const { name, goal, status, start_date, end_date } = this.form.value;
    this.store.updateSprint({
      sprintId: this.sprintId(),
      payload: {
      name: (name as string).trim(),
      goal: (goal as string) ?? null,
      status: status as SprintStatus,
      start_date: (start_date as string) || null,
      end_date: (end_date as string) || null,
      },
    });
  }

  private patchFormFromSprint(): void {
    const sprint = this.sprint();
    if (!sprint || !this.form) {
      return;
    }
    this.form.patchValue({
      name: sprint.name,
      goal: sprint.goal ?? '',
      status: sprint.status,
      start_date: sprint.start_date ?? '',
      end_date: sprint.end_date ?? '',
    });
  }

  protected onClose(): void {
    this.closed.emit();
  }

  private loadTickets(): void {
    const id = this.sprintId();
    if (!id) {
      return;
    }
    this.ticketStore.loadSprintTickets(id);
  }
}

