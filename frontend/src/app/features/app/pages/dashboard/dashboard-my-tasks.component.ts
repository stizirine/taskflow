import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@ngneat/transloco';
import { ListItemSkeletonComponent } from '@shared/ui/skeleton/list-item-skeleton.component';
import { DueDatePipe } from './due-date.pipe';

export interface DashboardTicket {
  id: string;
  project_id: string;
  key: string;
  title: string;
  status: 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';
  priority: 'HIGHEST' | 'HIGH' | 'MEDIUM' | 'LOW' | 'LOWEST';
  due_date?: string | null;
}

@Component({
  selector: 'app-dashboard-my-tasks',
  standalone: true,
  imports: [RouterLink, TranslocoPipe, ListItemSkeletonComponent, DueDatePipe],
  template: `
    <section class="mb-10">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-medium text-slate-200">
          {{ 'dashboard.myTasks.title' | transloco }}
        </h2>
        @if (hasMyTickets()) {
          <a
            routerLink="/app/projects"
            class="text-xs font-medium text-amber-400 hover:text-amber-300 transition-colors"
          >
            {{ 'dashboard.myTasks.viewAll' | transloco }}
          </a>
        }
      </div>

      @if (loading()) {
        <div class="rounded-xl border border-slate-700/80 bg-slate-900/50 px-4 py-4">
          <app-list-item-skeleton [items]="3" [compact]="true"></app-list-item-skeleton>
        </div>
      } @else if (!hasMyTickets()) {
        <div class="rounded-xl border border-dashed border-slate-700/80 bg-slate-900/30 px-6 py-8 text-center">
          <p class="text-slate-400 text-sm">{{ 'dashboard.myTasks.empty' | transloco }}</p>
        </div>
      } @else {
        <div class="rounded-xl border border-slate-700/80 bg-slate-900/50 divide-y divide-slate-800/80">
          @for (ticket of tickets(); track ticket.id) {
            <a
              [routerLink]="['/app', 'projects', ticket.project_id]"
              class="flex items-center gap-4 px-4 py-3 hover:bg-slate-800/50 transition-colors cursor-pointer"
            >
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                  <span class="text-[10px] font-mono text-slate-500">{{ ticket.key }}</span>
                  <span
                    class="inline-flex items-center rounded-full px-1.5 py-0.5 text-[9px] font-medium"
                    [class.bg-slate-700]="ticket.status === 'TODO'"
                    [class.text-slate-300]="ticket.status === 'TODO'"
                    [class.bg-blue-900/50]="ticket.status === 'IN_PROGRESS'"
                    [class.text-blue-300]="ticket.status === 'IN_PROGRESS'"
                    [class.bg-purple-900/50]="ticket.status === 'IN_REVIEW'"
                    [class.text-purple-300]="ticket.status === 'IN_REVIEW'"
                  >
                    {{ 'tickets.status.' + ticket.status | transloco }}
                  </span>
                </div>
                <p class="text-sm font-medium text-slate-100 truncate mt-0.5">
                  {{ ticket.title }}
                </p>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <span
                  class="inline-flex items-center rounded-full px-1.5 py-0.5 text-[9px] font-medium"
                  [class.bg-red-900/50]="ticket.priority === 'HIGHEST' || ticket.priority === 'HIGH'"
                  [class.text-red-300]="ticket.priority === 'HIGHEST' || ticket.priority === 'HIGH'"
                  [class.bg-amber-900/50]="ticket.priority === 'MEDIUM'"
                  [class.text-amber-300]="ticket.priority === 'MEDIUM'"
                  [class.bg-slate-700]="ticket.priority === 'LOW' || ticket.priority === 'LOWEST'"
                  [class.text-slate-300]="ticket.priority === 'LOW' || ticket.priority === 'LOWEST'"
                >
                  {{ 'tickets.priority.' + ticket.priority | transloco }}
                </span>
                @if (ticket.due_date) {
                  <span class="text-[10px] text-slate-500">
                    {{ ticket.due_date | dueDate }}
                  </span>
                }
              </div>
            </a>
          }
        </div>
      }
    </section>
  `,
})
export class DashboardMyTasksComponent {
  readonly loading = input.required<boolean>();
  readonly hasMyTickets = input.required<boolean>();
  readonly tickets = input.required<ReadonlyArray<DashboardTicket>>();
}

