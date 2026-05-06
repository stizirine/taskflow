import { Component, input } from '@angular/core';

@Component({
  selector: 'app-chart-skeleton',
  standalone: true,
  template: `
    <div
      class="w-full rounded-xl border border-slate-700/80 bg-slate-900/60 p-3 overflow-hidden"
      [style.height]="height()"
    >
      <div class="h-4 w-28 rounded bg-slate-800/80 mb-3 animate-pulse"></div>
      <div class="h-full w-full rounded-lg bg-slate-800/60 animate-pulse"></div>
    </div>
  `,
})
export class ChartSkeletonComponent {
  height = input<string>('8rem');
}

