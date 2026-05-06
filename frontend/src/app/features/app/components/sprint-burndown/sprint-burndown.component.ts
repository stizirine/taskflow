import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';

import type { SprintBurndownPoint } from '@core/sprints/sprint.models';

@Component({
  selector: 'app-sprint-burndown',
  standalone: true,
  imports: [DatePipe],
  template: `
    <section class="mt-4 rounded-xl border border-slate-700/80 bg-slate-900/50 px-4 py-3">
      <h3 class="text-xs font-semibold text-slate-200 mb-2">
        Burndown
      </h3>

      @if (!points().length) {
        <p class="text-[11px] text-slate-400">
          Aucun point de burndown pour ce sprint.
        </p>
      } @else {
        <div class="flex items-end gap-1 h-24">
          @for (p of points(); track p.date) {
            <div class="flex flex-col items-center gap-1 flex-1">
              <div class="w-full bg-slate-800 rounded-full overflow-hidden h-full flex items-end">
                <div
                  class="w-full bg-emerald-500 rounded-full"
                  [style.height.%]="maxHeight ? (p.remaining_story_points / maxHeight) * 100 : 0"
                ></div>
              </div>
              <span class="text-[9px] text-slate-400">
                {{ p.date | date: 'MM/dd' }}
              </span>
            </div>
          }
        </div>
      }
    </section>
  `,
})
export class SprintBurndownComponent {
  points = input<SprintBurndownPoint[]>([]);

  get maxHeight(): number {
    return this.points().reduce((max, p) => Math.max(max, p.remaining_story_points), 0) || 0;
  }
}

