import { Component, input } from '@angular/core';

@Component({
  selector: 'app-list-item-skeleton',
  standalone: true,
  template: `
    <div class="space-y-2" [class.space-y-1]="compact()">
      @for (_ of [].constructor(items()); track $index) {
        <div
          class="rounded-xl border border-slate-700/80 bg-slate-900/60 flex items-center gap-3 animate-pulse"
          [class.px-4]="!compact()"
          [class.py-3]="!compact()"
          [class.px-3]="compact()"
          [class.py-2]="compact()"
          >
          @if (showAvatar()) {
            <div
              class="rounded-full bg-slate-800"
              [class.h-8]="!compact()"
              [class.w-8]="!compact()"
              [class.h-6]="compact()"
              [class.w-6]="compact()"
            ></div>
          }
          <div class="flex-1" [class.space-y-1.5]="!compact()" [class.space-y-1]="compact()">
            <div class="h-3 w-2/3 rounded bg-slate-800"></div>
            <div class="h-3 w-1/2 rounded bg-slate-800"></div>
          </div>
        </div>
      }
    </div>
  `,
})
export class ListItemSkeletonComponent {
  items = input<number>(3);
  compact = input<boolean>(false);
  showAvatar = input<boolean>(true);
}

