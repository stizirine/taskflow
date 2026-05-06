import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@ngneat/transloco';
import type { LandingFeature } from './landing.data';

@Component({
  selector: 'app-landing-features',
  standalone: true,
  imports: [TranslocoPipe],
  template: `
    <section id="features" class="py-16 lg:py-24">
      <div class="text-center mb-12 lg:mb-16">
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-50 mb-3">
          {{ 'landing.features.title' | transloco }}
        </h2>
        <p class="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
          {{ 'landing.features.subtitle' | transloco }}
        </p>
      </div>
      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        @for (feature of features(); track feature.titleKey) {
          <div
            class="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-6 transition-all duration-300 hover:border-amber-500/30 hover:shadow-[0_0_40px_rgba(250,204,21,0.08)]"
          >
            <div
              class="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/10 text-xl mb-4"
              aria-hidden="true"
            >
              {{ feature.icon }}
            </div>
            <h3 class="font-semibold text-slate-50 mb-2">
              {{ feature.titleKey | transloco }}
            </h3>
            <p class="text-sm text-slate-400">
              {{ feature.descKey | transloco }}
            </p>
          </div>
        }
      </div>
    </section>
  `,
})
export class LandingFeaturesComponent {
  readonly features = input.required<LandingFeature[]>();
}
