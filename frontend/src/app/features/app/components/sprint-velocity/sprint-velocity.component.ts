import { Component, computed, input } from '@angular/core';

import type { SprintVelocityPoint } from '@core/sprints/sprint.models';

@Component({
  selector: 'app-sprint-velocity',
  standalone: true,
  template: `
    <section class="rounded-xl border border-slate-700/80 bg-slate-900/50 px-4 py-3">
      <div class="flex items-center justify-between mb-2">
        <h3 class="text-xs font-semibold text-slate-200">
          Velocity
        </h3>
        @if (averageVelocity() !== null) {
          <span class="text-[11px] text-slate-400">
            {{ averageVelocity() }} pts / sprint
          </span>
        }
      </div>

      @if (!points().length) {
        <p class="text-[11px] text-slate-400">
          Aucune donnée de vélocité pour ce projet.
        </p>
      } @else {
        <ul class="space-y-1.5">
          @for (p of points(); track p.sprint_id) {
            <li class="flex items-center justify-between text-[11px] text-slate-300">
              <span class="truncate mr-2">
                {{ p.sprint_name }}
              </span>
              <span class="shrink-0 text-slate-400">
                {{ p.completed_story_points }} / {{ p.total_story_points }} pts
              </span>
            </li>
          }
        </ul>
      }
    </section>
  `,
})
export class SprintVelocityComponent {
  points = input<SprintVelocityPoint[]>([]);

  readonly averageVelocity = computed<number | null>(() => {
    const items = this.points();
    if (!items.length) {
      return null;
    }

    const doneSprints = items.filter((p) => p.completed_story_points > 0);
    if (!doneSprints.length) {
      return null;
    }

    const total = doneSprints.reduce((sum, p) => sum + p.completed_story_points, 0);
    return Math.round(total / doneSprints.length);
  });
}

