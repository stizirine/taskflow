import { Component, input, output } from '@angular/core';
import { TranslocoPipe } from '@ngneat/transloco';

import type { TeamMember } from '@core/teams/team.models';
import { AppButtonComponent } from '@shared/ui/app-button.component';

@Component({
  selector: 'app-team-members',
  standalone: true,
  imports: [TranslocoPipe, AppButtonComponent],
  template: `
    <div class="space-y-3">
      <h3 class="text-sm font-semibold text-slate-200">
        {{ 'teams.currentMembers' | transloco }}
      </h3>

      @if (!members().length) {
        <p class="text-xs text-slate-400">
          {{ 'teams.noMembers' | transloco }}
        </p>
      } @else {
        <div class="divide-y divide-slate-800">
          @for (member of members(); track member.user_id) {
            <div class="flex items-center justify-between py-3">
              <div class="flex items-center gap-3">
                <div
                  class="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-medium text-slate-200"
                >
                  {{ member.first_name.charAt(0) }}{{ member.last_name.charAt(0) }}
                </div>
                <div>
                  <p class="text-sm font-medium text-slate-100">
                    {{ member.first_name }} {{ member.last_name }}
                  </p>
                  <p class="text-xs text-slate-400">
                    {{ member.email }}
                  </p>
                </div>
              </div>
              <app-button
                variant="ghost"
                size="sm"
                tone="danger"
                (appClick)="removeMember.emit(member)"
              >
                {{ 'teams.remove' | transloco }}
              </app-button>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class TeamMembersComponent {
  readonly members = input.required<ReadonlyArray<TeamMember>>();
  readonly removeMember = output<TeamMember>();
}

