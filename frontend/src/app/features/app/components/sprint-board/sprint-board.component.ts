import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { TranslocoPipe } from '@ngneat/transloco';

import { TicketStore } from '@core/tickets/ticket.store';
import { MemberStore } from '@core/members/member.store';
import { TicketStatus, TicketPriority, TICKET_STATUS_OPTIONS, type Ticket } from '@core/tickets/ticket.models';
import { TicketFiltersComponent, TicketFilters } from '@features/app/components/ticket-filters/ticket-filters.component';
import { TicketCardSkeletonComponent } from '@shared/ui/skeleton/ticket-card-skeleton.component';

@Component({
  selector: 'app-sprint-board',
  standalone: true,
  imports: [TranslocoPipe, TicketFiltersComponent, TicketCardSkeletonComponent],
  template: `
    <div class="pt-3">
      <app-ticket-filters
        class="mb-4 block"
        (filtersChanged)="onFiltersChanged($event)"
      ></app-ticket-filters>

      @if (loading()) {
        <div class="flex gap-4 overflow-x-auto pb-2">
          @for (_ of [0, 1, 2]; track $index) {
            <section
              class="min-w-[240px] flex-1 rounded-xl bg-slate-900/40 border border-slate-700/60 px-3 py-3"
            >
              <div class="space-y-2">
                <div class="h-3 w-24 rounded bg-slate-800/80 animate-pulse"></div>
                <app-ticket-card-skeleton></app-ticket-card-skeleton>
                <app-ticket-card-skeleton></app-ticket-card-skeleton>
              </div>
            </section>
          }
        </div>
      } @else if (!hasAnyTicket()) {
        <p class="text-[11px] text-slate-400">
          {{ 'sprints.tickets.empty' | transloco }}
        </p>
      } @else {
        <div class="flex gap-4 overflow-x-auto pb-2">
          @for (col of ticketsByStatus(); track col.status) {
            <section
              class="min-w-[240px] flex-1 rounded-xl bg-slate-900/40 border border-slate-700/60"
              (dragover)="onDragOver($event)"
              (drop)="onDrop(col.status)"
            >
              <!-- Column Header -->
              <header class="flex items-center justify-between px-3 py-2.5 border-b border-slate-700/50">
                <div class="flex items-center gap-2">
                  <span class="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                    {{ 'tickets.status.' + col.status | transloco }}
                  </span>
                  <span class="inline-flex items-center justify-center h-5 min-w-[20px] px-1.5 rounded-md bg-slate-700/80 text-[10px] font-semibold text-slate-300">
                    {{ col.tickets.length }}
                  </span>
                </div>
                <button type="button" class="text-slate-500 hover:text-slate-300 transition-colors">
                  <span class="text-sm">⋯</span>
                </button>
              </header>

              <!-- Tickets List -->
              <div class="p-2 space-y-2 min-h-[60px]">
                @for (t of col.tickets; track t.id) {
                  <article
                    class="group rounded-lg bg-slate-800 border border-slate-700/80 p-3 cursor-pointer hover:bg-slate-750 hover:border-slate-600 transition-all shadow-sm"
                    draggable="true"
                    (dragstart)="onDragStart(t)"
                    (click)="onTicketClick(t.id)"
                  >
                    <!-- Title -->
                    <p class="text-[13px] font-medium text-slate-100 leading-snug mb-3">
                      {{ t.title }}
                    </p>

                    <!-- Footer: Key + Priority | Avatar -->
                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-1.5">
                        <span [class]="getPriorityIconClass(t.priority)">
                          {{ getPriorityIcon(t.priority) }}
                        </span>
                        <span class="text-[11px] text-slate-400 font-mono">
                          {{ t.key }}
                        </span>
                      </div>

                      <!-- Assignee Avatar -->
                      @if (getAssignee(t.assignee_id); as assignee) {
                        <div
                          class="h-6 w-6 rounded-full bg-emerald-600 text-[10px] font-semibold flex items-center justify-center text-slate-950"
                          [title]="assignee.first_name + ' ' + assignee.last_name"
                        >
                          {{ getInitials(assignee.first_name, assignee.last_name) }}
                        </div>
                      } @else {
                        <div
                          class="h-6 w-6 rounded-full bg-slate-700 text-[10px] flex items-center justify-center text-slate-400"
                          [title]="'tickets.fields.unassigned' | transloco"
                        >
                          ?
                        </div>
                      }
                    </div>
                  </article>
                }
              </div>
            </section>
          }

          <!-- Add Column Button -->
          <div class="min-w-[60px] flex items-start justify-center pt-3">
            <button
              type="button"
              class="h-8 w-8 rounded-lg bg-slate-800/50 border border-slate-700/50 text-slate-500 hover:bg-slate-700 hover:text-slate-300 transition-colors flex items-center justify-center"
            >
              <span class="text-lg">+</span>
            </button>
          </div>
        </div>
      }
    </div>
  `,
})
export class SprintBoardComponent {
  sprintId = input.required<string>();
  ticketSelected = output<string>();

  protected readonly ticketStore = inject(TicketStore);
  private readonly memberStore = inject(MemberStore);

  private readonly statuses = TICKET_STATUS_OPTIONS.map((o) => o.value);
  private draggedTicketId: string | null = null;

  protected readonly filters = signal<TicketFilters>({
    search: '',
    type: null,
    priority: null,
  });

  protected readonly loading = computed(() => this.ticketStore.sprintLoading());

  protected readonly filteredTickets = computed(() => {
    let tickets = this.ticketStore.sprintTickets();
    const f = this.filters();

    if (f.search) {
      const search = f.search.toLowerCase();
      tickets = tickets.filter(
        (t) =>
          t.title.toLowerCase().includes(search) ||
          t.key.toLowerCase().includes(search),
      );
    }

    if (f.type) {
      tickets = tickets.filter((t) => t.type === f.type);
    }

    if (f.priority) {
      tickets = tickets.filter((t) => t.priority === f.priority);
    }

    return tickets;
  });

  protected readonly ticketsByStatus = computed<{ status: TicketStatus; tickets: Ticket[] }[]>(
    () => {
      const tickets = this.filteredTickets();
      return this.statuses.map((status) => ({
        status,
        tickets: tickets.filter((t) => t.status === status),
      }));
    },
  );

  protected readonly hasAnyTicket = computed(() =>
    this.ticketsByStatus().some((col) => col.tickets.length > 0),
  );

  protected readonly totalTicketCount = computed(() =>
    this.ticketStore.sprintTickets().length,
  );

  protected readonly filteredTicketCount = computed(() =>
    this.filteredTickets().length,
  );

  protected onFiltersChanged(filters: TicketFilters): void {
    this.filters.set(filters);
  }

  private readonly loadEffect = effect(() => {
    const id = this.sprintId();
    if (!id) return;
    this.ticketStore.loadSprintTickets(id);
  });

  protected onDragStart(ticket: Ticket): void {
    this.draggedTicketId = ticket.id;
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  protected onDrop(status: TicketStatus): void {
    if (!this.draggedTicketId) {
      return;
    }
    const ticketId = this.draggedTicketId;
    this.draggedTicketId = null;

    this.ticketStore.updateTicket({
      ticketId,
      payload: { status },
    });
  }

  protected onTicketClick(ticketId: string): void {
    this.ticketSelected.emit(ticketId);
  }

  protected getAssignee(assigneeId: string | null) {
    if (!assigneeId) return null;
    return this.memberStore.members().find((m) => m.user_id === assigneeId) ?? null;
  }

  protected getInitials(firstName: string | null, lastName: string | null): string {
    const f = firstName?.charAt(0)?.toUpperCase() ?? '';
    const l = lastName?.charAt(0)?.toUpperCase() ?? '';
    return f + l || '?';
  }

  protected getPriorityIcon(priority: TicketPriority): string {
    const icons: Record<TicketPriority, string> = {
      [TicketPriority.HIGHEST]: '⬆',
      [TicketPriority.HIGH]: '↑',
      [TicketPriority.MEDIUM]: '→',
      [TicketPriority.LOW]: '↓',
      [TicketPriority.LOWEST]: '⬇',
    };
    return icons[priority] ?? '→';
  }

  protected getPriorityIconClass(priority: TicketPriority): string {
    const base = 'inline-flex items-center justify-center h-4 w-4 rounded text-[10px] font-bold';
    const colors: Record<TicketPriority, string> = {
      [TicketPriority.HIGHEST]: 'bg-red-500/20 text-red-400',
      [TicketPriority.HIGH]: 'bg-orange-500/20 text-orange-400',
      [TicketPriority.MEDIUM]: 'bg-amber-500/20 text-amber-400',
      [TicketPriority.LOW]: 'bg-blue-500/20 text-blue-400',
      [TicketPriority.LOWEST]: 'bg-slate-500/20 text-slate-400',
    };
    return `${base} ${colors[priority] ?? 'bg-slate-500/20 text-slate-400'}`;
  }
}

