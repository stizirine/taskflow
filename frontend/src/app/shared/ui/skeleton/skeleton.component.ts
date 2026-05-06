import { Component, input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  template: `
    <div
      class="animate-pulse bg-slate-800/70"
      [style.width]="width()"
      [style.height]="height()"
      [style.borderRadius]="borderRadius()"
    ></div>
  `,
})
export class SkeletonComponent {
  width = input<string>('100%');
  height = input<string>('1rem');
  borderRadius = input<string>('0.75rem');
}

