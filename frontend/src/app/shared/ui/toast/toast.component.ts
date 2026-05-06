import { Component, inject } from '@angular/core';
import { ToastService, Toast } from './toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur-sm animate-slide-in"
          [class]="getToastClasses(toast)"
        >
          <span class="shrink-0 text-lg" [innerHTML]="getIcon(toast.type)"></span>
          <p class="flex-1 text-sm font-medium">{{ toast.message }}</p>
          <button
            type="button"
            class="shrink-0 text-xs opacity-60 hover:opacity-100 transition-opacity"
            (click)="dismiss(toast.id)"
          >
            ✕
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    .animate-slide-in {
      animation: slideIn 0.3s ease-out;
    }
  `,
})
export class ToastContainerComponent {
  protected readonly toastService = inject(ToastService);

  protected getToastClasses(toast: Toast): string {
    const baseClasses = 'min-w-[280px] max-w-sm';
    const typeClasses: Record<string, string> = {
      success: 'bg-emerald-900/90 border-emerald-700/60 text-emerald-100',
      error: 'bg-red-900/90 border-red-700/60 text-red-100',
      warning: 'bg-amber-900/90 border-amber-700/60 text-amber-100',
      info: 'bg-slate-800/90 border-slate-700/60 text-slate-100',
    };
    return `${baseClasses} ${typeClasses[toast.type] || typeClasses['info']}`;
  }

  protected getIcon(type: string): string {
    const icons: Record<string, string> = {
      success: '✓',
      error: '✗',
      warning: '⚠',
      info: 'ℹ',
    };
    return icons[type] || icons['info'];
  }

  protected dismiss(id: string): void {
    this.toastService.dismiss(id);
  }
}
