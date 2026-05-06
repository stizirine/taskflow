import { Component, input } from '@angular/core';
import { NgClass } from '@angular/common';

type AppCardVariant = 'default' | 'bordered' | 'muted';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [NgClass],
  template: `
    <section [ngClass]="classes">
      <ng-content></ng-content>
    </section>
  `,
})
export class AppCardComponent {
  variant = input<AppCardVariant>('bordered');

  get classes(): string[] {
    const base = ['rounded-xl', 'px-4', 'py-3', 'bg-slate-900/50'];

    if (this.variant() === 'default') {
      return base;
    }

    if (this.variant() === 'muted') {
      return ['rounded-xl', 'px-4', 'py-3', 'bg-slate-900/40', 'border', 'border-dashed', 'border-slate-700/80'];
    }

    return ['rounded-xl', 'px-4', 'py-3', 'bg-slate-900/50', 'border', 'border-slate-700/80'];
  }
}

