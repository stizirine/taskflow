import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoPipe } from '@ngneat/transloco';

import { AuthStore } from '@core/auth/auth.store';
import { OrganizationStore } from '@core/organizations/organization.store';
import { type Organization, OrgMemberRole } from '@core/organizations/organization.models';
import { ModalComponent } from '@shared/ui/modal/modal.component';
import { ListItemSkeletonComponent } from '@shared/ui/skeleton/list-item-skeleton.component';

@Component({
  selector: 'app-organizations-page',
  standalone: true,
  imports: [TranslocoPipe, ReactiveFormsModule, ModalComponent, ListItemSkeletonComponent],
  template: `
    <div class="flex-1">
      <h1 class="text-3xl font-bold tracking-tight mb-2">
        {{ 'appNav.items.organizations' | transloco }}
      </h1>
            <p class="text-slate-400 mb-8 text-sm">
              Liste de vos organisations et invitations (MVP).
            </p>

            @if (isAppAdmin()) {
              <div class="mb-6">
                <button
                  type="button"
                  class="inline-flex items-center rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-300 transition-colors"
                  (click)="openCreateOrg()"
                >
                  {{ 'organizations.create' | transloco }}
                </button>
              </div>
            }

            <div class="space-y-4">
              @if (orgStore.loading()) {
                <app-list-item-skeleton [items]="3"></app-list-item-skeleton>
              } @else if (orgStore.isEmpty()) {
                <div class="rounded-xl border border-slate-700/80 bg-slate-900/50 px-6 py-8 text-center">
                  <p class="text-slate-400 text-sm">
                    {{ 'dashboard.orgs.empty' | transloco }}
                  </p>
                </div>
              } @else {
                <ul class="space-y-3">
                  @for (org of orgStore.organizations(); track org.id) {
                    <li class="rounded-xl border border-slate-700/80 bg-slate-900/50 px-4 py-4 flex items-center justify-between gap-4">
                      <div>
                        <p class="text-sm font-medium text-slate-100">
                          {{ org.name }}
                        </p>
                        @if (org.description) {
                          <p class="text-xs text-slate-400 mt-1">
                            {{ org.description }}
                          </p>
                        }
                      </div>
                      <div class="flex items-center gap-3 text-xs">
                        <span class="inline-flex items-center rounded-full bg-slate-800 px-3 py-1 text-slate-200">
                          {{ org.current_role }}
                        </span>
                        @if (org.current_role === OrgMemberRole.ADMIN || org.current_role === OrgMemberRole.MANAGER) {
                          <button
                            type="button"
                            class="inline-flex items-center rounded-full bg-amber-400 px-3 py-1 font-semibold text-slate-950 hover:bg-amber-300 transition-colors"
                            (click)="openInvite(org)"
                          >
                            {{ 'organizations.invite' | transloco }}
                          </button>
                        }
                      </div>
                    </li>
                  }
                </ul>
              }
            </div>
    </div>

    @if (showCreateOrg()) {
      <app-modal
        [title]="'organizations.createTitle' | transloco"
        (closed)="closeCreateOrg()"
      >
        <p class="text-xs text-slate-400 mb-4">
          {{ 'organizations.createHelper' | transloco }}
        </p>

        <form [formGroup]="createOrgForm" (ngSubmit)="onSubmitCreateOrg()" class="space-y-4">
              <div class="space-y-1.5">
                <label for="create-org-name" class="block text-xs font-medium text-slate-200">
                  {{ 'org.name' | transloco }}
                </label>
                <input
                  id="create-org-name"
                  type="text"
                  formControlName="name"
                  class="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
                  [placeholder]="'org.namePlaceholder' | transloco"
                />
              </div>
              <div class="space-y-1.5">
                <label for="create-org-slug" class="block text-xs font-medium text-slate-200">
                  {{ 'org.slug' | transloco }}
                </label>
                <input
                  id="create-org-slug"
                  type="text"
                  formControlName="slug"
                  class="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
                  [placeholder]="'org.slugPlaceholder' | transloco"
                />
              </div>
              <div class="space-y-1.5">
                <label for="create-org-desc" class="block text-xs font-medium text-slate-200">
                  {{ 'org.description' | transloco }}
                </label>
                <textarea
                  id="create-org-desc"
                  formControlName="description"
                  rows="2"
                  class="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
                ></textarea>
              </div>
              <div class="space-y-1.5">
                <label for="create-org-manager-email" class="block text-xs font-medium text-slate-200">
                  {{ 'organizations.managerEmailLabel' | transloco }}
                </label>
                <input
                  id="create-org-manager-email"
                  type="email"
                  formControlName="managerEmail"
                  class="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
                  [placeholder]="'organizations.managerEmailPlaceholder' | transloco"
                />
              </div>

              <div class="flex gap-3 pt-2">
                <button
                  type="button"
                  class="flex-1 rounded-xl border border-slate-600 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors"
                  (click)="closeCreateOrg()"
                >
                  {{ 'common.cancel' | transloco }}
                </button>
                <button
                  type="submit"
                  class="flex-1 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-300 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  [disabled]="createOrgForm.invalid || orgStore.creating()"
                >
                  <span class="inline-flex items-center justify-center gap-2">
                    @if (orgStore.creating()) {
                      <span class="inline-block h-3 w-3 rounded-full border-2 border-slate-900 border-t-transparent animate-spin"></span>
                    }
                    <span>
                      {{ 'dashboard.orgs.createSubmit' | transloco }}
                    </span>
                  </span>
                </button>
              </div>
            </form>
      </app-modal>
      }

      @if (orgStore.inviteOrg(); as org) {
        <app-modal
          [title]="'organizations.invite' | transloco"
          (closed)="closeInvite()"
        >
          <p class="text-xs text-slate-400 mb-4">
            {{ 'organizations.inviteHelper' | transloco }}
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
                  placeholder="manager@example.com"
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
                  {{ 'organizations.inviteSubmit' | transloco }}
                </button>
              </div>
            </form>
        </app-modal>
      }
  `,
})
export class OrganizationsPageComponent implements OnInit {
  protected readonly authStore = inject(AuthStore);
  protected readonly orgStore = inject(OrganizationStore);
  protected readonly OrgMemberRole = OrgMemberRole;
  private readonly fb = inject(FormBuilder);

  protected createOrgForm!: FormGroup;
  protected inviteForm!: FormGroup;

  protected readonly showCreateOrg = signal(false);

  protected readonly isAppAdmin = computed(() => this.authStore.user()?.is_app_admin ?? false);

  protected readonly userName = computed(() => {
    const user = this.authStore.user();
    if (!user) return null;
    return `${user.first_name} ${user.last_name}`;
  });

  ngOnInit(): void {
    this.createOrgForm = this.fb.group({
      name: ['', [Validators.required]],
      slug: ['', [Validators.required]],
      description: [''],
      managerEmail: ['', [Validators.email]],
    });
    this.inviteForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      role: [OrgMemberRole.MEMBER, [Validators.required]],
    });
    this.orgStore.loadOrganizations();
  }

  protected openCreateOrg(): void {
    this.showCreateOrg.set(true);
    this.createOrgForm.reset({
      name: '',
      slug: '',
      description: '',
      managerEmail: '',
    });
  }

  protected closeCreateOrg(): void {
    this.showCreateOrg.set(false);
  }

  protected onSubmitCreateOrg(): void {
    if (this.createOrgForm.invalid) {
      return;
    }
    const { name, slug, description, managerEmail } = this.createOrgForm.value;
    this.orgStore.createOrganization(
      {
        name: (name as string).trim(),
        slug: (slug as string).trim(),
        description: (description as string)?.trim() || undefined,
      },
      (managerEmail as string)?.trim() || undefined,
    );
    this.showCreateOrg.set(false);
  }

  protected openInvite(org: Organization): void {
    this.orgStore.openInvite(org);
    this.inviteForm.reset({
      email: '',
      role: OrgMemberRole.MEMBER,
    });
  }

  protected closeInvite(): void {
    this.orgStore.closeInvite();
  }

  protected onSubmitInvite(): void {
    if (this.inviteForm.invalid) {
      return;
    }
    const { email, role } = this.inviteForm.value;
    const org = this.orgStore.inviteOrg();
    if (!org || !email) {
      return;
    }
    this.orgStore.inviteMember(org.slug, {
      email: email as string,
      role: role as OrgMemberRole,
    });
  }
}

