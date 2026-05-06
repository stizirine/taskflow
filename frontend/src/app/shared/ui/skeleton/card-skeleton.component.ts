import { Component, input } from '@angular/core';

@Component({
  selector: 'app-card-skeleton',
  standalone: true,
  template: `
    <section
      class="rounded-xl border border-slate-700/80 bg-slate-900/60 px-4 py-4 space-y-2 animate-pulse"
    >
      <div class="flex items-center justify-between gap-2">
        <div class="space-y-1.5 flex-1">
          <div class="h-3 w-1/3 rounded bg-slate-800"></div>
          <div class="h-4 w-1/2 rounded bg-slate-700"></div>
        </div>
        @if (showIcon()) {
          <div class="h-8 w-8 rounded-lg bg-slate-800 shrink-0"></div>
        }
      </div>
      @if (showFooter()) {
        <div class="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
          <div class="h-3 w-1/3 rounded bg-slate-800"></div>
          <div class="h-3 w-1/4 rounded bg-slate-800"></div>
        </div>
      }
    </section>
  `,
})
export class CardSkeletonComponent {
  showIcon = input<boolean>(true);
  showFooter = input<boolean>(false);
}

