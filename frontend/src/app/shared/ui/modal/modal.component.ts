import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-modal',
  standalone: true,
  template: `
    <div class="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70">
      <div [class]="containerClasses()">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-sm font-semibold text-slate-100">
            {{ title() }}
          </h3>
          <button
            type="button"
            class="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-600 text-xs text-slate-300 hover:bg-slate-800 hover:text-slate-100 transition-colors"
            (click)="onClose()"
          >
            ✕
          </button>
        </div>

        <div class="mt-2">
          <ng-content></ng-content>
        </div>
      </div>
    </div>
  `,
})
export class ModalComponent {
  title = input<string>('');
  size = input<'sm' | 'md' | 'lg'>('md');
  closed = output<void>();

  protected containerClasses = computed(() => {
    const base = 'w-full rounded-2xl border border-slate-700 bg-slate-900 px-6 py-5 shadow-xl';
    const sizeClasses = {
      sm: 'max-w-sm',
      md: 'max-w-md',
      lg: 'max-w-2xl',
    };
    return `${base} ${sizeClasses[this.size()]}`;
  });

  protected onClose(): void {
    this.closed.emit();
  }
}

