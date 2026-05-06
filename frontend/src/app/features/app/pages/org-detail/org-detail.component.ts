import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@ngneat/transloco';

@Component({
  selector: 'app-org-detail',
  standalone: true,
  imports: [RouterLink, TranslocoPipe],
  template: `
    <div class="flex-1">
      <a routerLink="/app" class="text-sm text-slate-400 hover:text-amber-300 transition-colors mb-4 inline-block">
        {{ 'org.backToDashboard' | transloco }}
      </a>
      <h1 class="text-2xl font-semibold tracking-tight text-slate-50">
        {{ slug() }}
      </h1>
      <p class="mt-2 text-slate-400 text-sm">
        {{ 'org.detailComingSoon' | transloco }}
      </p>
    </div>
  `,
})
export class OrgDetailComponent {
  slug = input.required<string>();
}
