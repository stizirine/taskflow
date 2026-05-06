import { Component, OnInit, effect, inject, input, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@ngneat/transloco';

import { EpicStore } from '@core/epics/epic.store';
import { SprintStore } from '@core/sprints/sprint.store';
import { TICKET_PRIORITY_OPTIONS, TICKET_STATUS_OPTIONS } from '@core/tickets/ticket.models';
import { TicketStore } from '@core/tickets/ticket.store';
import { TicketDetailComponent } from '../ticket-detail/ticket-detail.component';
import { ListItemSkeletonComponent } from '@shared/ui/skeleton/list-item-skeleton.component';

@Component({
  selector: 'app-project-backlog',
  standalone: true,
  imports: [TranslocoPipe, ReactiveFormsModule, TicketDetailComponent, ListItemSkeletonComponent],
  template: `
    <section class="mt-6">
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-lg font-semibold text-slate-100">
          {{ 'backlog.title' | transloco }}
        </h2>
      </div>

      <form
        [formGroup]="quickForm"
        (ngSubmit)="onSubmitQuick()"
        class="mb-4 flex gap-2"
      >
        <input
          type="text"
          formControlName="title"
          class="flex-1 rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
          [placeholder]="'backlog.quickCreatePlaceholder' | transloco"
        />
        <button
          type="submit"
          class="rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-300 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          [disabled]="quickForm.invalid || store.creatingQuick()"
        >
          {{ 'backlog.quickCreateSubmit' | transloco }}
        </button>
      </form>

      <form
        [formGroup]="filterForm"
        (ngSubmit)="onApplyFilters()"
        class="mb-4 flex flex-wrap items-end gap-2 text-xs"
      >
        <div class="flex flex-col gap-1">
          <label class="text-[11px] font-medium text-slate-300">
            {{ 'backlog.filters.status' | transloco }}
          </label>
          <select
            formControlName="status"
            class="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-[11px] text-slate-100 focus:border-amber-400 focus:outline-none"
          >
            <option value="">
              {{ 'common.all' | transloco }}
            </option>
            @for (opt of statusOptions; track opt.value) {
              <option [ngValue]="opt.value">
                {{ opt.labelKey | transloco }}
              </option>
            }
          </select>
        </div>

        <div class="flex flex-col gap-1">
          <label class="text-[11px] font-medium text-slate-300">
            {{ 'backlog.filters.priority' | transloco }}
          </label>
          <select
            formControlName="priority"
            class="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-[11px] text-slate-100 focus:border-amber-400 focus:outline-none"
          >
            <option value="">
              {{ 'common.all' | transloco }}
            </option>
            @for (opt of priorityOptions; track opt.value) {
              <option [ngValue]="opt.value">
                {{ opt.labelKey | transloco }}
              </option>
            }
          </select>
        </div>

        <div class="flex flex-col gap-1">
          <label class="text-[11px] font-medium text-slate-300">
            Epics
          </label>
          <select
            formControlName="epic_id"
            class="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-[11px] text-slate-100 focus:border-amber-400 focus:outline-none"
          >
            <option value="">
              {{ 'common.all' | transloco }}
            </option>
            @for (epic of epicOptions; track epic.id) {
              <option [value]="epic.id">
                {{ epic.name }}
              </option>
            }
          </select>
        </div>

        <div class="flex flex-col gap-1 flex-1 min-w-[160px]">
          <label class="text-[11px] font-medium text-slate-300">
            {{ 'backlog.filters.search' | transloco }}
          </label>
          <input
            type="text"
            formControlName="q"
            class="w-full rounded-full bg-slate-800 border border-slate-700 px-3 py-1.5 text-[11px] text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
          />
        </div>

        <div class="flex gap-1">
          <button
            type="submit"
            class="rounded-full bg-slate-700 px-3 py-1.5 text-[11px] font-semibold text-slate-50 hover:bg-slate-600 transition-colors"
          >
            {{ 'backlog.filters.apply' | transloco }}
          </button>
          <button
            type="button"
            class="rounded-full border border-slate-600 px-3 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-700 transition-colors"
            (click)="onResetFilters()"
          >
            {{ 'backlog.filters.reset' | transloco }}
          </button>
        </div>
      </form>

      @if (store.loading()) {
        <app-list-item-skeleton [items]="3"></app-list-item-skeleton>
      } @else if (store.isEmpty()) {
        <p class="text-sm text-slate-400">
          {{ 'backlog.empty' | transloco }}
        </p>
      } @else {
        <div class="rounded-xl border border-slate-700/80 bg-slate-900/40">
          <header class="px-4 py-2.5 border-b border-slate-700/70 flex items-center justify-between">
            <span class="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              {{ 'backlog.title' | transloco }}
            </span>
            <span class="text-[11px] text-slate-500">
              {{ store.backlogTickets().length }} {{ 'tickets.list.count' | transloco }}
            </span>
          </header>

          <ul class="divide-y divide-slate-800/80">
            @for (ticket of store.backlogTickets(); track ticket.id) {
              <li
                class="px-4 py-3 flex items-start gap-3 cursor-pointer hover:bg-slate-900/80 transition-colors"
                (click)="selectTicket(ticket.id)"
              >
                <div class="mt-1 h-3 w-1.5 rounded-full bg-slate-600 shrink-0"></div>

                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium text-slate-100 truncate">
                    {{ ticket.title }}
                  </p>
                  <div class="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                    <span class="font-mono text-slate-400">
                      {{ ticket.key }}
                    </span>
                    <span class="px-1.5 py-0.5 rounded-full bg-slate-800/80 text-[10px]">
                      {{ 'tickets.type.' + ticket.type | transloco }}
                    </span>
                    <span class="px-1.5 py-0.5 rounded-full bg-slate-800/80 text-[10px]">
                      {{ 'tickets.priority.' + ticket.priority | transloco }}
                    </span>
                    @if (ticket.story_points !== null) {
                      <span class="px-1.5 py-0.5 rounded-full bg-slate-800/80 text-[10px]">
                        {{ ticket.story_points }} SP
                      </span>
                    }
                  </div>
                </div>

                @if (sprintStore.hasSprints()) {
                  <div class="shrink-0">
                    <label class="block text-[10px] text-slate-500 mb-1">
                      {{ 'sprints.title' | transloco }}
                    </label>
                    <select
                      class="rounded-full border border-slate-600 bg-slate-900/80 px-2 py-1 text-[11px] text-slate-200 focus:border-amber-400 focus:outline-none"
                      (click)="$event.stopPropagation()"
                      (change)="onMoveToSprint(ticket.id, $any($event.target).value)"
                    >
                      <option value="">
                        {{ 'sprints.planned' | transloco }}
                      </option>
                      @for (sprint of sprintStore.sprints(); track sprint.id) {
                        <option [value]="sprint.id">
                          {{ sprint.name }}
                        </option>
                      }
                    </select>
                  </div>
                }
              </li>
            }
          </ul>
        </div>
      }
      @if (selectedTicketId(); as ticketId) {
        <app-ticket-detail
          [ticketId]="ticketId"
          (closed)="onTicketClosed()"
        ></app-ticket-detail>
      }
    </section>
  `,
})
export class ProjectBacklogComponent implements OnInit {
  projectId = input.required<string>();

  protected readonly store = inject(TicketStore);
  protected readonly sprintStore = inject(SprintStore);
  protected readonly epicStore = inject(EpicStore);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  protected quickForm!: FormGroup;
  protected filterForm!: FormGroup;
  protected readonly selectedTicketId = signal<string | null>(null);

  protected get epicOptions() {
    return this.epicStore.epics();
  }

  protected readonly statusOptions = TICKET_STATUS_OPTIONS;
  protected readonly priorityOptions = TICKET_PRIORITY_OPTIONS;

  private readonly loadDataEffect = effect(() => {
    const pid = this.projectId();
    if (!pid) return;
    this.store.loadBacklog({ projectId: pid, filters: this.buildFilters() });
    this.sprintStore.loadSprints({ projectId: pid });
    this.epicStore.loadEpics(pid);
  });

  ngOnInit(): void {
    this.quickForm = this.fb.group({
      title: ['', [Validators.required]],
    });

    this.filterForm = this.fb.group({
      status: [''],
      priority: [''],
      q: [''],
      epic_id: [''],
    });
  }

  protected onSubmitQuick(): void {
    const pid = this.projectId();
    if (this.quickForm.invalid || !pid) {
      return;
    }
    const { title } = this.quickForm.value;
    this.router.navigate(['/app', 'projects', pid, 'tickets', 'new'], {
      queryParams: { title: (title as string).trim() },
    });
  }

  protected selectTicket(ticketId: string): void {
    this.selectedTicketId.set(ticketId);
  }

  protected onTicketClosed(): void {
    this.selectedTicketId.set(null);
  }

  protected onMoveToSprint(ticketId: string, sprintId: string): void {
    if (!sprintId) {
      return;
    }
    this.store.moveTicketToSprint(ticketId, sprintId);
  }

  protected onApplyFilters(): void {
    const pid = this.projectId();
    if (!pid) return;
    this.store.loadBacklog({ projectId: pid, filters: this.buildFilters() });
  }

  protected onResetFilters(): void {
    const pid = this.projectId();
    if (!pid) return;
    this.filterForm.reset({ status: '', priority: '', q: '' });
    this.store.loadBacklog({ projectId: pid, filters: this.buildFilters() });
  }

  private buildFilters() {
    const { status, priority, q, epic_id } = this.filterForm.value;
    return {
      status: status || undefined,
      priority: priority || undefined,
      q: (q as string)?.trim() || undefined,
      epic_id: epic_id || undefined,
    };
  }
}

