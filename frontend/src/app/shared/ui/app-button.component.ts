import { Component, EventEmitter, input, output } from '@angular/core';
import { NgClass } from '@angular/common';

type AppButtonVariant = 'primary' | 'secondary' | 'ghost';
type AppButtonSize = 'sm' | 'md';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [NgClass],
  template: `
    <button
      type="button"
      [disabled]="disabled()"
      [ngClass]="classes"
      (click)="onClick($event)"
    >
      <ng-content></ng-content>
    </button>
  `,
  host: {
    '[attr.aria-disabled]': 'disabled',
  },
})
export class AppButtonComponent {
  variant = input<AppButtonVariant>('primary');
  size = input<AppButtonSize>('md');
  disabled = input(false);

  appClick = output<MouseEvent>();

  get classes(): string[] {
    const base = [
      'inline-flex',
      'items-center',
      'justify-center',
      'font-semibold',
      'transition-colors',
      'whitespace-nowrap',
      'disabled:opacity-60',
      'disabled:cursor-not-allowed',
    ];

    const size =
      this.size() === 'sm'
        ? ['px-3', 'py-1.5', 'text-xs', 'rounded-xl']
        : ['px-4', 'py-2', 'text-sm', 'rounded-xl'];

    const variantClasses: string[] =
      this.variant() === 'primary'
        ? ['bg-emerald-500', 'text-slate-950', 'hover:bg-emerald-400']
        : this.variant() === 'secondary'
          ? [
              'border',
              'border-slate-600',
              'text-slate-200',
              'bg-slate-900',
              'hover:bg-slate-800',
            ]
          : [
              'bg-slate-800',
              'text-slate-50',
              'hover:bg-slate-700',
              'rounded-full',
              'px-3',
              'py-1.5',
              'text-[11px]',
            ];

    return [...base, ...size, ...variantClasses];
  }

  protected onClick(event: MouseEvent): void {
    if (this.disabled()) {
      event.preventDefault();
      return;
    }
    this.appClick.emit(event);
  }
}

