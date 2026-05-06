import { Component } from '@angular/core';
import { LandingContactComponent } from './landing-contact.component';
import { LandingFeaturesComponent } from './landing-features.component';
import { LandingFooterComponent } from './landing-footer.component';
import { LandingHeroComponent } from './landing-hero.component';
import { LandingNavComponent } from './landing-nav.component';
import {
  landingBoardColumns,
  landingBoardTasks,
  landingFeatures,
} from './landing.data';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [
    LandingNavComponent,
    LandingHeroComponent,
    LandingFeaturesComponent,
    LandingContactComponent,
    LandingFooterComponent,
  ],
  template: `
    <div class="min-h-screen bg-slate-950 text-slate-50 landing-shell">
      <app-landing-nav />
      <main class="px-6 lg:px-10 pt-16 pb-24 landing-main">
        <app-landing-hero
          [columns]="boardColumns"
          [taskMap]="boardTasks"
        />
        <app-landing-features [features]="features" />
        <app-landing-contact />
        <app-landing-footer [currentYear]="currentYear" />
      </main>
    </div>
  `,
})
export class LandingComponent {
  readonly boardColumns = landingBoardColumns;
  readonly boardTasks = landingBoardTasks;
  readonly features = landingFeatures;
  readonly currentYear = new Date().getFullYear();
}
