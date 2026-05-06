import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@ngneat/transloco';

@Component({
  selector: 'app-admin-placeholder',
  standalone: true,
  imports: [TranslocoPipe],
  template: `
    <div class="flex-1">
      <h1 class="text-3xl font-bold tracking-tight mb-2">
        {{ titleKey() | transloco }}
      </h1>
      <p class="text-slate-400 text-sm">
        {{ 'appNav.comingSoon' | transloco }}
      </p>
    </div>
  `,
})
export class AdminPlaceholderComponent {
  titleKey = input('appNav.items.settings');
}
