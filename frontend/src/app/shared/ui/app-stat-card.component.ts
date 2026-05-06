import { NgClass } from '@angular/common';
import { Component, input } from '@angular/core';

type Trend = 'up' | 'down' | 'neutral';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [NgClass],
  template: `
    <section
      class="rounded-xl border border-slate-700/80 bg-slate-900/60 px-4 py-3 flex flex-col gap-1.5"
    >
      <div class="flex items-center justify-between gap-2">
        <p class="text-[11px] font-medium text-slate-300">
          {{ label() }}
        </p>
        @if (trendLabel()) {
          <span
            [ngClass]="[
              'text-[10px]',
              trend() === 'up'
                ? 'text-emerald-400'
                : trend() === 'down'
                  ? 'text-red-400'
                  : 'text-slate-500'
            ]"
          >
            {{ trendLabel() }}
          </span>
        }
      </div>

      <div class="flex items-baseline gap-2">
        <p class="text-xl font-semibold text-slate-50">
          {{ value() }}
        </p>
        @if (suffix()) {
          <p class="text-xs text-slate-400">
            {{ suffix() }}
          </p>
        }
      </div>

      @if (helper()) {
        <p class="text-[11px] text-slate-500">
          {{ helper() }}
        </p>
      }
    </section>
  `,
})
export class AppStatCardComponent {
  label = input<string>('');
  value = input<string | number>('');
  suffix = input<string>('');
  helper = input<string>('');
  trend = input<Trend>('neutral');
  trendLabel = input<string>('');
}

