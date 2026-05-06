import { Component, input } from '@angular/core';
import { NgClass } from '@angular/common';

type AppBadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';
type AppBadgeVariant = 'solid' | 'outline' | 'pill';

@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [NgClass],
  template: `
    <span [ngClass]="classes">
      <ng-content></ng-content>
    </span>
  `,
})
export class AppBadgeComponent {
  tone = input<AppBadgeTone>('neutral');
  variant = input<AppBadgeVariant>('solid');

  get classes(): string[] {
    const base = [
      'inline-flex',
      'items-center',
      'justify-center',
      'text-[10px]',
      'font-semibold',
      'tracking-wide',
      'uppercase',
      'px-2',
      'py-0.5',
      'rounded-full',
    ];

    const toneMap: Record<AppBadgeTone, { solid: string[]; outline: string[] }> = {
      neutral: {
        solid: ['bg-slate-800', 'text-slate-100'],
        outline: ['border', 'border-slate-600', 'text-slate-200'],
      },
      success: {
        solid: ['bg-emerald-600/80', 'text-slate-50'],
        outline: ['border', 'border-emerald-500', 'text-emerald-300'],
      },
      warning: {
        solid: ['bg-amber-500/90', 'text-slate-950'],
        outline: ['border', 'border-amber-400', 'text-amber-300'],
      },
      danger: {
        solid: ['bg-red-500/90', 'text-slate-50'],
        outline: ['border', 'border-red-500', 'text-red-300'],
      },
      info: {
        solid: ['bg-sky-600/90', 'text-slate-50'],
        outline: ['border', 'border-sky-500', 'text-sky-300'],
      },
    };

    const tone = toneMap[this.tone()];
    const variantClasses =
      this.variant() === 'outline'
        ? tone.outline
        : this.variant() === 'pill'
          ? [...tone.solid, 'px-3', 'py-1', 'text-[11px]']
          : tone.solid;

    return [...base, ...variantClasses];
  }
}

