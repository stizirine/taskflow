import { Component, computed, input } from '@angular/core';
import { DatePipe } from '@angular/common';

import type { CfdPoint } from '@core/sprints/sprint.models';

@Component({
  selector: 'app-sprint-cfd',
  standalone: true,
  imports: [DatePipe],
  template: `
    @if (!points().length) {
      <p class="text-[11px] text-slate-400">
        Aucune donnée CFD disponible.
      </p>
    } @else {
      <div class="flex items-end gap-0.5 h-32">
        @for (p of points(); track p.date; let i = $index) {
          @if (showIndex(i)) {
            <div class="flex flex-col items-center gap-1 flex-1 min-w-[4px]">
              <div class="w-full flex flex-col-reverse rounded overflow-hidden h-24">
                <div
                  class="w-full bg-emerald-500"
                  [style.height.%]="percentOf(p.done)"
                  title="Done: {{ p.done }}"
                ></div>
                <div
                  class="w-full bg-amber-400"
                  [style.height.%]="percentOf(p.in_review)"
                  title="In Review: {{ p.in_review }}"
                ></div>
                <div
                  class="w-full bg-blue-500"
                  [style.height.%]="percentOf(p.in_progress)"
                  title="In Progress: {{ p.in_progress }}"
                ></div>
                <div
                  class="w-full bg-slate-600"
                  [style.height.%]="percentOf(p.todo)"
                  title="To Do: {{ p.todo }}"
                ></div>
              </div>
              @if (showLabel(i)) {
                <span class="text-[8px] text-slate-400 whitespace-nowrap">
                  {{ p.date | date: 'MM/dd' }}
                </span>
              }
            </div>
          }
        }
      </div>

      <div class="flex items-center gap-3 mt-3 text-[10px]">
        <span class="flex items-center gap-1">
          <span class="w-2 h-2 rounded-full bg-slate-600"></span>
          To Do
        </span>
        <span class="flex items-center gap-1">
          <span class="w-2 h-2 rounded-full bg-blue-500"></span>
          In Progress
        </span>
        <span class="flex items-center gap-1">
          <span class="w-2 h-2 rounded-full bg-amber-400"></span>
          In Review
        </span>
        <span class="flex items-center gap-1">
          <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
          Done
        </span>
      </div>
    }
  `,
})
export class SprintCfdComponent {
  points = input<CfdPoint[]>([]);

  protected readonly maxTotal = computed(() => {
    return this.points().reduce(
      (max, p) => Math.max(max, p.todo + p.in_progress + p.in_review + p.done),
      0
    );
  });

  protected percentOf(value: number): number {
    const max = this.maxTotal();
    return max > 0 ? (value / max) * 100 : 0;
  }

  protected showIndex(i: number): boolean {
    const len = this.points().length;
    if (len <= 15) return true;
    const step = Math.ceil(len / 15);
    return i % step === 0 || i === len - 1;
  }

  protected showLabel(i: number): boolean {
    const len = this.points().length;
    if (len <= 10) return true;
    const step = Math.ceil(len / 10);
    return i % step === 0 || i === len - 1;
  }
}
