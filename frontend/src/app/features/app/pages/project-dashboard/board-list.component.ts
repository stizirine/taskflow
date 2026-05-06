import { Component, OnInit, input, signal } from '@angular/core';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-board-list',
  standalone: true,
  imports: [NgClass],
  template: `
    <section class="w-full rounded-xl border border-slate-700/80 bg-slate-900/40">
      <div
        class="px-4 py-3 border-b border-slate-700/80 flex items-center justify-between rounded-t-xl"
      >
        <div class="flex items-center gap-3">
          @if (collapsible()) {
            <button
              type="button"
              class="flex h-6 w-6 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-[11px] text-slate-300 hover:bg-slate-800 hover:text-slate-50 transition-colors"
              (click)="onToggle()"
            >
              {{ isCollapsed() ? '▸' : '▾' }}
            </button>
          }
          <span class="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            {{ title() }}
          </span>
          @if (badge()) {
            <span
              class="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
              [ngClass]="badgeClass()"
            >
              {{ badge() }}
            </span>
          }
          @if (subtitle()) {
            <span class="ml-3 text-[11px] text-slate-400">
              {{ subtitle() }}
            </span>
          }
        </div>

        <div class="flex items-center gap-2">
          <ng-content select="[app-board-list-actions]"></ng-content>
        </div>
      </div>

      @if (!isCollapsed()) {
        <div class="px-2 py-2">
          <ng-content></ng-content>
        </div>
      }
    </section>
  `,
})
export class BoardListComponent implements OnInit {
  title = input.required<string>();
  badge = input<string | null>(null);
  badgeClass = input<string | string[]>('bg-emerald-600/80 text-slate-50');
  subtitle = input<string | null>(null);
  collapsible = input<boolean>(false);
  startCollapsed = input<boolean>(false);

  readonly isCollapsed = signal(false);

  ngOnInit(): void {
    this.isCollapsed.set(this.startCollapsed());
  }

  protected onToggle(): void {
    this.isCollapsed.update((v) => !v);
  }
}

