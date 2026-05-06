import { Component } from '@angular/core';
import { TranslocoPipe } from '@ngneat/transloco';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [TranslocoPipe],
  template: `
    <div class="flex-1">
      <h1 class="text-3xl font-bold tracking-tight mb-2">
        {{ 'appNav.items.settings' | transloco }}
      </h1>
      <p class="text-slate-400 mb-8 text-sm">
        Page paramètres à implémenter (profil, langue, préférences…).
      </p>
    </div>
  `,
})
export class SettingsPageComponent {}
