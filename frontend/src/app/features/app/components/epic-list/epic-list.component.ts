import { Component, computed, inject, input, output } from '@angular/core';
import { TranslocoPipe } from '@ngneat/transloco';

import { EpicStore } from '@core/epics/epic.store';
import { TicketStore } from '@core/tickets/ticket.store';
import { ListItemSkeletonComponent } from '@shared/ui/skeleton/list-item-skeleton.component';

@Component({
  selector: 'app-epic-list',
  standalone: true,
  imports: [TranslocoPipe, ListItemSkeletonComponent],
  template: `
    <section class="rounded-xl border border-slate-700/80 bg-slate-900/50 px-4 py-4">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-sm font-semibold text-slate-100">
          {{ 'epics.title' | transloco }}
        </h3>
        <button
          type="button"
          class="inline-flex items-center rounded-full bg-amber-400/90 px-3 py-1.5 text-[11px] font-semibold text-slate-900 hover:bg-amber-400 transition-colors"
          (click)="createEpic.emit()"
        >
          {{ 'epics.create' | transloco }}
        </button>
      </div>

      @if (epicStore.loading()) {
        <app-list-item-skeleton [items]="3"></app-list-item-skeleton>
      } @else if (epicStore.isEmpty()) {
        <p class="text-xs text-slate-400">{{ 'epics.empty' | transloco }}</p>
      } @else {
        <ul class="space-y-2">
          @for (epic of epicStore.epics(); track epic.id) {
            <li
              class="flex items-center justify-between gap-3 px-3 py-2 rounded-lg border border-slate-700/60 bg-slate-800/50 hover:bg-slate-800 transition-colors cursor-pointer"
              [class.ring-2]="selectedEpicId() === epic.id"
              [class.ring-amber-400/50]="selectedEpicId() === epic.id"
              (click)="onSelectEpic(epic.id)"
            >
              <div class="flex items-center gap-2 min-w-0">
                <span
                  class="h-3 w-3 rounded-full shrink-0"
                  [style.backgroundColor]="epic.color || '#6366f1'"
                ></span>
                <span class="text-sm text-slate-100 truncate">{{ epic.name }}</span>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <span class="text-[10px] text-slate-400">
                  {{ getTicketCount(epic.id) }} {{ 'tickets.list.count' | transloco }}
                </span>
                @if (epic.progress_percent > 0) {
                  <div class="w-16 h-1.5 rounded-full bg-slate-700 overflow-hidden">
                    <div
                      class="h-full bg-emerald-500 rounded-full"
                      [style.width.%]="epic.progress_percent"
                    ></div>
                  </div>
                }
              </div>
            </li>
          }
        </ul>

        @if (selectedEpicId()) {
          <div class="mt-3 pt-3 border-t border-slate-700/60">
            <button
              type="button"
              class="text-[11px] text-slate-400 hover:text-slate-200"
              (click)="onSelectEpic(null)"
            >
              {{ 'epics.clearFilter' | transloco : { default: 'Afficher tous les tickets' } }}
            </button>
          </div>
        }
      }
    </section>
  `,
})
export class EpicListComponent {
  protected readonly epicStore = inject(EpicStore);
  private readonly ticketStore = inject(TicketStore);

  projectId = input.required<string>();
  selectedEpicId = input<string | null>(null);

  createEpic = output<void>();
  epicSelected = output<string | null>();

  protected getTicketCount(epicId: string): number {
    const allTickets = [
      ...this.ticketStore.backlogTickets(),
      ...this.ticketStore.sprintTickets(),
    ];
    return allTickets.filter((t) => t.epic_id === epicId).length;
  }

  protected onSelectEpic(epicId: string | null): void {
    const newValue = this.selectedEpicId() === epicId ? null : epicId;
    this.epicSelected.emit(newValue);
  }
}
