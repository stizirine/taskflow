import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoPipe } from '@ngneat/transloco';

import { TeamStore } from '@core/teams/team.store';
import type { Team, TeamMember } from '@core/teams/team.models';
import { OrgMemberRole } from '@core/organizations/organization.models';
import { ModalComponent } from '@shared/ui/modal/modal.component';
import { AppButtonComponent } from '@shared/ui/app-button.component';
import { AppCardComponent } from '@shared/ui/app-card.component';
import { AppBadgeComponent } from '@shared/ui/app-badge.component';
import { AppStatCardComponent } from '@shared/ui/app-stat-card.component';
import { ListItemSkeletonComponent } from '@shared/ui/skeleton/list-item-skeleton.component';
import { TableRowSkeletonComponent } from '@shared/ui/skeleton/table-row-skeleton.component';
import { TeamMembersComponent } from './team-members.component';

@Component({
  selector: 'app-team-page',
  standalone: true,
  imports: [
    TranslocoPipe,
    FormsModule,
    ReactiveFormsModule,
    ModalComponent,
    AppButtonComponent,
    AppCardComponent,
    AppBadgeComponent,
    AppStatCardComponent,
    ListItemSkeletonComponent,
    TableRowSkeletonComponent,
    TeamMembersComponent,
  ],
  template: `
    <div class="flex-1 -mx-6 lg:-mx-10">
      <!-- Header -->
      <header class="mb-6 flex items-start justify-between gap-4">
        <div class="text-left">
          <h1 class="text-3xl font-bold tracking-tight text-left">
            {{ 'appNav.items.team' | transloco }}
          </h1>
          <p class="mt-1 text-sm text-slate-400 text-left">
            {{ 'teams.helper' | transloco }}
          </p>
        </div>
        <app-button variant="primary" size="md" (appClick)="openCreateTeam()">
          {{ 'teams.create' | transloco }}
        </app-button>
      </header>

      <!-- Stat cards -->
      <div class="mb-6 grid gap-3 md:grid-cols-3">
        <app-stat-card
          [label]="'teams.stats.totalMembers' | transloco"
          [value]="store.totalMembers()"
          [helper]="'teams.stats.totalMembersHelper' | transloco"
        />
        <app-stat-card
          [label]="'teams.stats.activeTasks' | transloco"
          [value]="activeTasks()"
          [helper]="'teams.stats.activeTasksHelper' | transloco"
        />
        <app-stat-card
          [label]="'teams.stats.capacity' | transloco"
          [value]="capacity()"
          suffix="%"
          [helper]="'teams.stats.capacityHelper' | transloco"
        />
      </div>

      <!-- Team list -->
      <div class="space-y-4">
        @if (store.loading()) {
          <app-card variant="bordered">
            <div class="overflow-x-auto">
              <table class="min-w-full text-left text-sm text-slate-200">
                <thead class="text-xs text-slate-400 border-b border-slate-700/80">
                  <tr>
                    <th class="py-2 pr-4">
                      {{ 'teams.table.team' | transloco }}
                    </th>
                    <th class="py-2 pr-4">
                      {{ 'teams.table.members' | transloco }}
                    </th>
                    <th class="py-2 pr-4">
                      {{ 'teams.table.actions' | transloco }}
                    </th>
                  </tr>
                </thead>
                <app-table-row-skeleton [rows]="3" [columns]="3"></app-table-row-skeleton>
              </table>
            </div>
          </app-card>
        } @else if (store.isEmpty()) {
          <app-card variant="muted">
            <p class="text-slate-400 text-sm text-center">
              {{ 'teams.empty' | transloco }}
            </p>
          </app-card>
        } @else {
          <app-card variant="bordered">
            <div class="flex items-center justify-between mb-3">
              <p class="text-sm font-semibold text-slate-100">
                {{ 'teams.list.title' | transloco }}
              </p>
              <p class="text-xs text-slate-500">
                {{ 'teams.list.count' | transloco : { count: store.teamsCount() } }}
              </p>
            </div>

            <div class="overflow-x-auto">
              <table class="min-w-full text-left text-sm text-slate-200">
                <thead class="text-xs text-slate-400 border-b border-slate-700/80">
                  <tr>
                    <th class="py-2 pr-4">
                      {{ 'teams.table.team' | transloco }}
                    </th>
                    <th class="py-2 pr-4">
                      {{ 'teams.table.members' | transloco }}
                    </th>
                    <th class="py-2 pr-4">
                      {{ 'teams.table.actions' | transloco }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  @for (team of store.teams(); track team.id) {
                    <tr class="border-b border-slate-800/60 last:border-0">
                      <td class="py-3 pr-4">
                        <div class="flex flex-col gap-0.5">
                          <span class="text-sm font-medium text-slate-100">
                            {{ team.name }}
                          </span>
                          @if (team.description) {
                            <span class="text-xs text-slate-400">
                              {{ team.description }}
                            </span>
                          }
                        </div>
                      </td>
                      <td class="py-3 pr-4">
                        <app-badge tone="neutral" variant="pill">
                          {{ 'teams.membersCount' | transloco : { count: team.members_count } }}
                        </app-badge>
                      </td>
                      <td class="py-3 pr-4">
                        <div class="flex gap-2">
                          <app-button
                            variant="secondary"
                            size="sm"
                            (appClick)="openManageMembers(team)"
                          >
                            {{ 'teams.manageMembers' | transloco }}
                          </app-button>
                          <app-button
                            variant="ghost"
                            size="sm"
                            (appClick)="openInvite(team)"
                          >
                            {{ 'teams.invite' | transloco }}
                          </app-button>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </app-card>
        }
      </div>
    </div>

    <!-- Create team modal -->
    @if (showCreateTeam()) {
      <app-modal
        [title]="'teams.createTitle' | transloco"
        (closed)="closeCreateTeam()"
      >
        <p class="text-xs text-slate-400 mb-4">
          {{ 'teams.createHelper' | transloco }}
        </p>

        <form [formGroup]="createForm" (ngSubmit)="onSubmitCreateTeam()" class="space-y-4">
          <div class="space-y-1.5">
            <label for="create-team-name" class="block text-xs font-medium text-slate-200">
              {{ 'teams.name' | transloco }}
            </label>
            <input
              id="create-team-name"
              type="text"
              formControlName="name"
              class="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
            />
          </div>
          <div class="space-y-1.5">
            <label for="create-team-desc" class="block text-xs font-medium text-slate-200">
              {{ 'teams.description' | transloco }}
            </label>
            <textarea
              id="create-team-desc"
              formControlName="description"
              rows="2"
              class="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
            ></textarea>
          </div>

          <div class="flex gap-3 pt-2">
            <button
              type="button"
              class="flex-1 rounded-xl border border-slate-600 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors"
              (click)="closeCreateTeam()"
            >
              {{ 'common.cancel' | transloco }}
            </button>
            <button
              type="submit"
              class="flex-1 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-300 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              [disabled]="createForm.invalid || store.creating()"
            >
              <span class="inline-flex items-center justify-center gap-2">
                @if (store.creating()) {
                  <span class="inline-block h-3 w-3 rounded-full border-2 border-slate-900 border-t-transparent animate-spin"></span>
                }
                <span>
                  {{ 'teams.createSubmit' | transloco }}
                </span>
              </span>
            </button>
          </div>
        </form>
      </app-modal>
    }

    <!-- Manage members modal -->
    @if (managingTeam) {
      <app-modal
        [title]="'teams.manageMembersTitle' | transloco : { team: managingTeam.name }"
        size="lg"
        (closed)="closeManageMembers()"
      >
        <div class="space-y-6">
          <!-- Add member section -->
          <div class="space-y-3">
            <h3 class="text-sm font-semibold text-slate-200">
              {{ 'teams.addMember' | transloco }}
            </h3>

            @if (store.loadingMembers()) {
              <app-list-item-skeleton [items]="2"></app-list-item-skeleton>
            } @else if (!store.hasAvailableMembers()) {
              <p class="text-xs text-slate-400">
                {{ 'teams.noAvailableMembers' | transloco }}
              </p>
            } @else {
              <div class="flex gap-2">
                <select
                  [(ngModel)]="selectedUserId"
                  class="flex-1 rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
                >
                  <option value="">{{ 'teams.selectMember' | transloco }}</option>
                  @for (member of store.availableMembers(); track member.user_id) {
                    <option [value]="member.user_id">
                      {{ member.first_name }} {{ member.last_name }} ({{ member.email }})
                    </option>
                  }
                </select>
                <app-button
                  variant="primary"
                  size="md"
                  [disabled]="!selectedUserId || store.addingMember()"
                  (appClick)="onAddMember()"
                >
                  <span class="inline-flex items-center justify-center gap-2">
                    @if (store.addingMember()) {
                      <span class="inline-block h-3 w-3 rounded-full border-2 border-slate-900 border-t-transparent animate-spin"></span>
                    }
                    <span>
                      {{ 'teams.add' | transloco }}
                    </span>
                  </span>
                </app-button>
              </div>
            }
          </div>

          <!-- Current members list -->
          <app-team-members
            [members]="store.teamMembers()"
            (removeMember)="onRemoveMember($event)"
          ></app-team-members>
        </div>

        <div class="flex justify-end pt-4 mt-4 border-t border-slate-800">
          <app-button variant="secondary" size="md" (appClick)="closeManageMembers()">
            {{ 'common.close' | transloco }}
          </app-button>
        </div>
      </app-modal>
    }

    <!-- Invite modal -->
    @if (inviteTeam) {
      <app-modal
        [title]="'teams.inviteTitle' | transloco : { team: inviteTeam.name }"
        (closed)="closeInvite()"
      >
        <p class="text-xs text-slate-400 mb-4">
          {{ 'teams.inviteHelper' | transloco }}
        </p>

        <form [formGroup]="inviteForm" (ngSubmit)="onSubmitInvite()" class="space-y-4">
          <div class="space-y-1.5">
            <label for="invite-email" class="block text-xs font-medium text-slate-200">
              {{ 'auth.register.email' | transloco }}
            </label>
            <input
              id="invite-email"
              type="email"
              formControlName="email"
              class="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
            />
          </div>

          <div class="space-y-1.5">
            <label for="invite-role" class="block text-xs font-medium text-slate-200">
              {{ 'organizations.inviteRoleLabel' | transloco }}
            </label>
            <select
              id="invite-role"
              formControlName="role"
              class="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
            >
              <option [ngValue]="OrgMemberRole.MANAGER">
                {{ 'organizations.role.manager' | transloco }}
              </option>
              <option [ngValue]="OrgMemberRole.MEMBER">
                {{ 'organizations.role.member' | transloco }}
              </option>
            </select>
          </div>

          <div class="flex gap-3 pt-2">
            <button
              type="button"
              class="flex-1 rounded-xl border border-slate-600 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors"
              (click)="closeInvite()"
            >
              {{ 'common.cancel' | transloco }}
            </button>
            <button
              type="submit"
              class="flex-1 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-300 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              [disabled]="inviteForm.invalid"
            >
              {{ 'teams.sendInvite' | transloco }}
            </button>
          </div>
        </form>
      </app-modal>
    }
  `,
})
export class TeamPageComponent implements OnInit {
  protected readonly store = inject(TeamStore);
  protected readonly OrgMemberRole = OrgMemberRole;
  private readonly fb = inject(FormBuilder);

  protected createForm: FormGroup;
  protected inviteForm: FormGroup;

  protected inviteTeam: Team | null = null;
  protected managingTeam: Team | null = null;
  protected selectedUserId = '';

   protected readonly showCreateTeam = signal(false);

  protected readonly activeTasks = computed(() => 0);
  protected readonly capacity = computed(() => 0);

  constructor() {
    this.createForm = this.fb.group({
      name: ['', [Validators.required]],
      description: [''],
    });

    this.inviteForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      role: [OrgMemberRole.MEMBER, [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.store.loadTeams();
  }

  protected openCreateTeam(): void {
    this.showCreateTeam.set(true);
    this.createForm.reset({
      name: '',
      description: null,
    });
  }

  protected closeCreateTeam(): void {
    this.showCreateTeam.set(false);
  }

  protected onSubmitCreateTeam(): void {
    if (this.createForm.invalid) {
      return;
    }
    const value = this.createForm.value;
    this.store.createTeam({
      name: value.name!.trim(),
      description: (value.description ?? '') || undefined,
    });
  }

  protected openManageMembers(team: Team): void {
    this.managingTeam = team;
    this.selectedUserId = '';
    this.store.selectTeam(team.id);
  }

  protected closeManageMembers(): void {
    this.managingTeam = null;
    this.store.clearSelectedTeam();
  }

  protected onAddMember(): void {
    if (!this.managingTeam || !this.selectedUserId) {
      return;
    }
    this.store.addMember(this.managingTeam.id, this.selectedUserId);
    this.selectedUserId = '';
  }

  protected onRemoveMember(member: TeamMember): void {
    if (!this.managingTeam) {
      return;
    }
    this.store.removeMember(this.managingTeam.id, member.user_id);
  }

  protected openInvite(team: Team): void {
    this.inviteTeam = team;
    this.inviteForm.reset({
      email: '',
      role: OrgMemberRole.MEMBER,
    });
  }

  protected closeInvite(): void {
    this.inviteTeam = null;
  }

  protected onSubmitInvite(): void {
    if (!this.inviteTeam || this.inviteForm.invalid) {
      return;
    }
    const value = this.inviteForm.value;
    this.store.inviteMember(this.inviteTeam.id, {
      email: value.email!.trim(),
      role: value.role!,
    });
    this.closeInvite();
  }
}
