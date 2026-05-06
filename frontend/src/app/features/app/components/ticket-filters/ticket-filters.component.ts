import { Component, computed, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoPipe } from '@ngneat/transloco';

import {
  TicketPriority,
  TicketType,
  TICKET_PRIORITY_OPTIONS,
  TICKET_TYPE_OPTIONS,
} from '@core/tickets/ticket.models';

export interface TicketFilters {
  search: string;
  type: TicketType | null;
  priority: TicketPriority | null;
}

@Component({
  selector: 'app-ticket-filters',
  standalone: true,
  imports: [FormsModule, TranslocoPipe],
  template: `
    <div class="flex flex-wrap items-center gap-2">
      <!-- Search input -->
      <div class="relative">
        <input
          type="text"
          [ngModel]="search()"
          (ngModelChange)="onSearchChange($event)"
          [placeholder]="'tickets.filters.searchPlaceholder' | transloco"
          class="w-48 rounded-lg bg-slate-800/80 border border-slate-700 px-3 py-1.5 pl-8 text-xs text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
        />
        <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">🔍</span>
      </div>

      <!-- Type filter -->
      <select
        [ngModel]="selectedType()"
        (ngModelChange)="onTypeChange($event)"
        class="rounded-lg bg-slate-800/80 border border-slate-700 px-3 py-1.5 text-xs text-slate-50 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
      >
        <option [ngValue]="null">{{ 'tickets.filters.allTypes' | transloco }}</option>
        @for (opt of typeOptions; track opt.value) {
          <option [ngValue]="opt.value">{{ opt.labelKey | transloco }}</option>
        }
      </select>

      <!-- Priority filter -->
      <select
        [ngModel]="selectedPriority()"
        (ngModelChange)="onPriorityChange($event)"
        class="rounded-lg bg-slate-800/80 border border-slate-700 px-3 py-1.5 text-xs text-slate-50 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
      >
        <option [ngValue]="null">{{ 'tickets.filters.allPriorities' | transloco }}</option>
        @for (opt of priorityOptions; track opt.value) {
          <option [ngValue]="opt.value">{{ opt.labelKey | transloco }}</option>
        }
      </select>

      @if (hasActiveFilters()) {
        <button
          type="button"
          class="rounded-lg border border-slate-600 px-2.5 py-1.5 text-[11px] text-slate-300 hover:bg-slate-700 transition-colors"
          (click)="onClearFilters()"
        >
          {{ 'tickets.filters.clear' | transloco }}
        </button>
      }
    </div>
  `,
})
export class TicketFiltersComponent {
  protected readonly typeOptions = TICKET_TYPE_OPTIONS;
  protected readonly priorityOptions = TICKET_PRIORITY_OPTIONS;

  protected readonly search = signal('');
  protected readonly selectedType = signal<TicketType | null>(null);
  protected readonly selectedPriority = signal<TicketPriority | null>(null);

  protected readonly hasActiveFilters = computed(
    () => this.search() || this.selectedType() || this.selectedPriority(),
  );

  filtersChanged = output<TicketFilters>();

  protected onSearchChange(value: string): void {
    this.search.set(value);
    this.emitFilters();
  }

  protected onTypeChange(value: TicketType | null): void {
    this.selectedType.set(value);
    this.emitFilters();
  }

  protected onPriorityChange(value: TicketPriority | null): void {
    this.selectedPriority.set(value);
    this.emitFilters();
  }

  protected onClearFilters(): void {
    this.search.set('');
    this.selectedType.set(null);
    this.selectedPriority.set(null);
    this.emitFilters();
  }

  private emitFilters(): void {
    this.filtersChanged.emit({
      search: this.search(),
      type: this.selectedType(),
      priority: this.selectedPriority(),
    });
  }
}
