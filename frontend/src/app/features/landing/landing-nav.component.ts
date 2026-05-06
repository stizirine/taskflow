import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'app-landing-nav',
  standalone: true,
  imports: [RouterLink, TranslocoPipe],
  template: `
    <header
      class="border-b border-slate-900/70 bg-slate-950/80 backdrop-blur flex items-center justify-between px-6 lg:px-10 py-4"
    >
      <div class="flex items-center gap-2">
        <span
          class="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-400 via-amber-300 to-emerald-300 text-sm font-semibold text-slate-950 shadow-[0_0_30px_rgba(250,204,21,0.45)]"
        >
          TF
        </span>
        <span class="text-sm font-semibold tracking-tight text-slate-50">
          {{ 'common.appName' | transloco }}
        </span>
      </div>

      <nav class="hidden md:flex items-center gap-6 text-sm text-slate-300">
        <a href="#features" class="hover:text-slate-50 transition-colors">
          {{ 'nav.features' | transloco }}
        </a>
        <a href="#contact" class="hover:text-slate-50 transition-colors">
          {{ 'nav.contact' | transloco }}
        </a>
      </nav>

      <div class="flex items-center gap-4">
        <div
          class="hidden sm:flex items-center gap-1 rounded-full border border-slate-700/70 bg-slate-900/70 px-1 py-0.5 text-[11px]"
        >
          <button
            type="button"
            class="px-2 py-0.5 rounded-full uppercase tracking-[0.16em]"
            [class.bg-slate-100]="isActiveLang('fr')"
            [class.text-slate-900]="isActiveLang('fr')"
            [class.text-slate-300]="!isActiveLang('fr')"
            (click)="setLang('fr')"
          >
            FR
          </button>
          <button
            type="button"
            class="px-2 py-0.5 rounded-full uppercase tracking-[0.16em]"
            [class.bg-slate-100]="isActiveLang('en')"
            [class.text-slate-900]="isActiveLang('en')"
            [class.text-slate-300]="!isActiveLang('en')"
            (click)="setLang('en')"
          >
            EN
          </button>
        </div>

        <a
          routerLink="/account/login"
          class="text-sm font-medium text-slate-200 hover:text-amber-300 transition-colors"
        >
          {{ 'auth.login.title' | transloco }}
        </a>
        <a
          routerLink="/register"
          class="inline-flex items-center justify-center rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 shadow-[0_0_40px_rgba(250,204,21,0.45)] hover:bg-amber-300 transition-colors"
        >
          {{ 'landing.hero.primaryCta' | transloco }}
        </a>
      </div>
    </header>
  `,
})
export class LandingNavComponent {
  private readonly transloco = inject(TranslocoService);

  setLang(lang: 'fr' | 'en'): void {
    this.transloco.setActiveLang(lang);
  }

  isActiveLang(lang: 'fr' | 'en'): boolean {
    return this.transloco.getActiveLang() === lang;
  }
}
