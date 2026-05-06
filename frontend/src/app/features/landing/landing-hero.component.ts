import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@ngneat/transloco';
import { IconComponent } from '@shared/components/ui/icon/icon.component';
import type { LandingBoardColumn, LandingBoardTask } from './landing.data';

@Component({
  selector: 'app-landing-hero',
  standalone: true,
  imports: [RouterLink, TranslocoPipe, IconComponent],
  template: `
    <section class="landing-hero">
      <div class="space-y-6 landing-hero-left">
        <p class="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
          {{ 'landing.hero.badge' | transloco }}
        </p>
        <h1 class="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-slate-50">
          {{ 'landing.hero.title' | transloco }}
        </h1>
        <p class="text-sm sm:text-base text-slate-300 max-w-xl">
          {{ 'landing.hero.subtitle' | transloco }}
        </p>

        <div class="flex flex-wrap gap-3">
          <a
            routerLink="/register"
            class="inline-flex items-center justify-center rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_40px_rgba(250,204,21,0.45)] hover:bg-amber-300 transition-colors"
          >
            {{ 'landing.hero.primaryCta' | transloco }}
          </a>
          <button
            type="button"
            class="inline-flex items-center justify-center rounded-full border border-slate-700/70 px-4 py-2.5 text-sm font-medium text-slate-100 hover:border-amber-400/80 hover:text-amber-200 transition-colors"
          >
            {{ 'landing.hero.secondaryCta' | transloco }}
          </button>
        </div>

        <div class="flex flex-wrap gap-6 text-xs text-slate-400">
          <div class="flex items-center gap-2">
            <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
            <span class="text-xs" [innerHTML]="'landing.hero.onboarding' | transloco"></span>
          </div>
          <div class="flex items-center gap-2">
            <span class="h-1.5 w-1.5 rounded-full bg-amber-300"></span>
            <span class="text-xs">{{ 'landing.hero.boardHighlight' | transloco }}</span>
          </div>
        </div>
      </div>

      <div
        class="landing-hero-board rounded-2xl border border-amber-500/20 bg-linear-to-b from-slate-900/80 to-slate-950/90 p-4 shadow-[0_0_90px_rgba(250,204,21,0.25)]"
      >
        <div class="flex items-center gap-1 pb-3 px-2">
          <span class="h-2.5 w-2.5 rounded-full bg-rose-500/70"></span>
          <span class="h-2.5 w-2.5 rounded-full bg-amber-400/70"></span>
          <span class="h-2.5 w-2.5 rounded-full bg-emerald-400/70"></span>
        </div>

        <div class="rounded-xl border border-slate-800/80 bg-slate-900/70 p-4 space-y-4">
          <div class="flex items-center justify-between">
            <div class="space-y-1">
              <p class="text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
                {{ 'landing.hero.boardTitle' | transloco }}
              </p>
              <p class="text-xs text-slate-400">
                {{ 'landing.hero.boardSubtitle' | transloco }}
              </p>
            </div>
          </div>

          <div class="grid grid-cols-4 gap-3 text-[11px] text-slate-100">
            @for (col of columns(); track col.titleKey) {
              <div class="space-y-2">
                <p class="text-[11px] font-semibold text-slate-300">
                  {{ col.titleKey | transloco }}
                </p>
                <div class="space-y-2">
                  @for (taskKey of col.taskKeys; track taskKey) {
                    @let task = taskMap()[taskKey];
                    @if (task) {
                      <div
                        class="rounded-lg border p-2 space-y-1"
                        [class.border-slate-800]="!task.done"
                        [class.bg-slate-900/80]="!task.done"
                        [class.border-emerald-500/40]="task.done"
                        [class.bg-emerald-500/10]="task.done"
                      >
                        <p class="font-medium">{{ task.titleKey | transloco }}</p>
                        <p
                          class="text-[10px] flex items-center gap-1"
                          [class.text-slate-400]="!task.done"
                          [class.text-emerald-300]="task.done"
                        >
                          <app-icon [name]="task.icon" class=""></app-icon>
                          {{ task.metaKey | transloco }}
                        </p>
                      </div>
                    }
                  }
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    </section>
  `,
})
export class LandingHeroComponent {
  readonly columns = input.required<LandingBoardColumn[]>();
  readonly taskMap = input.required<Record<string, LandingBoardTask>>();
}
