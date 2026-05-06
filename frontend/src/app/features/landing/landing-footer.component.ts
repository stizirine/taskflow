import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@ngneat/transloco';

@Component({
  selector: 'app-landing-footer',
  standalone: true,
  imports: [TranslocoPipe],
  template: `
    <footer class="border-t border-slate-800/80 py-8 mt-12">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="flex items-center gap-2">
          <span
            class="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-400 via-amber-300 to-emerald-300 text-sm font-semibold text-slate-950"
          >
            TF
          </span>
          <span class="text-sm font-semibold text-slate-50">{{ 'common.appName' | transloco }}</span>
        </div>
        <p class="text-xs text-slate-400">
          {{ 'landing.footer.copy' | transloco : { year: currentYear() } }}
        </p>
      </div>
    </footer>
  `,
})
export class LandingFooterComponent {
  readonly currentYear = input.required<number>();
}
