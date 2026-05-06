import { Component } from '@angular/core';
import { SkeletonComponent } from '@shared/ui/skeleton/skeleton.component';
import { ListItemSkeletonComponent } from '@shared/ui/skeleton/list-item-skeleton.component';

@Component({
  selector: 'app-ticket-detail-skeleton',
  standalone: true,
  imports: [SkeletonComponent, ListItemSkeletonComponent],
  template: `
    <section class="rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl overflow-hidden">
      <!-- Header skeleton -->
      <div class="flex items-center justify-between px-6 py-4 border-b border-slate-700/80 bg-slate-800/40">
        <div class="flex items-center gap-3">
          <div class="h-6 w-6 rounded bg-slate-700 animate-pulse"></div>
          <app-skeleton width="6rem" height="1.25rem"></app-skeleton>
        </div>
        <div class="h-7 w-7 rounded-full border border-slate-700 bg-slate-800 animate-pulse"></div>
      </div>

      <!-- Body skeleton: main + sidebar -->
      <div class="flex flex-col lg:flex-row">
        <!-- Main column -->
        <div class="flex-1 px-6 py-5 space-y-4">
          <app-skeleton width="70%" height="1.75rem"></app-skeleton>
          <div class="space-y-2">
            <app-skeleton height="0.85rem"></app-skeleton>
            <app-skeleton width="90%" height="0.85rem"></app-skeleton>
            <app-skeleton width="80%" height="0.85rem"></app-skeleton>
          </div>
          <div class="pt-4 border-t border-slate-800/80 space-y-2">
            <app-skeleton width="40%" height="0.9rem"></app-skeleton>
            <app-list-item-skeleton [items]="2"></app-list-item-skeleton>
          </div>
          <div class="pt-4 border-t border-slate-800/80 space-y-2">
            <app-skeleton width="35%" height="0.9rem"></app-skeleton>
            <app-list-item-skeleton [items]="2"></app-list-item-skeleton>
          </div>
        </div>

        <!-- Sidebar column -->
        <aside
          class="w-full lg:w-72 border-t lg:border-t-0 lg:border-l border-slate-700/80 bg-slate-800/20 px-5 py-5 space-y-3"
        >
          <div class="space-y-2">
            <app-skeleton width="50%" height="0.75rem"></app-skeleton>
            <app-skeleton height="2.25rem"></app-skeleton>
          </div>
          <div class="space-y-2">
            <app-skeleton width="55%" height="0.75rem"></app-skeleton>
            <div class="flex items-center gap-2">
              <div class="h-6 w-6 rounded-full bg-slate-700 animate-pulse"></div>
              <app-skeleton width="60%" height="0.75rem"></app-skeleton>
            </div>
          </div>
          <div class="space-y-2">
            <app-skeleton width="45%" height="0.75rem"></app-skeleton>
            <app-skeleton height="2.25rem"></app-skeleton>
          </div>
          <div class="space-y-2">
            <app-skeleton width="52%" height="0.75rem"></app-skeleton>
            <app-skeleton height="2.25rem"></app-skeleton>
          </div>
          <div class="space-y-2 pt-2 border-t border-slate-800/70">
            <app-skeleton width="60%" height="0.75rem"></app-skeleton>
            <app-skeleton width="70%" height="0.75rem"></app-skeleton>
          </div>
        </aside>
      </div>
    </section>
  `,
})
export class TicketDetailSkeletonComponent {}

