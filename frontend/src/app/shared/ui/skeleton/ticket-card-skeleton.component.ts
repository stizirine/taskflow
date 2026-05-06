import { Component } from '@angular/core';

@Component({
  selector: 'app-ticket-card-skeleton',
  standalone: true,
  template: `
    <article
      class="rounded-lg bg-slate-800/70 border border-slate-700/80 p-3 shadow-sm space-y-2 animate-pulse"
    >
      <div class="h-3.5 w-5/6 rounded bg-slate-700"></div>
      <div class="flex items-center justify-between gap-3 pt-1">
        <div class="flex items-center gap-2">
          <div class="h-4 w-4 rounded-full bg-slate-700"></div>
          <div class="h-3 w-16 rounded bg-slate-700"></div>
        </div>
        <div class="h-6 w-6 rounded-full bg-slate-700"></div>
      </div>
    </article>
  `,
})
export class TicketCardSkeletonComponent {}

