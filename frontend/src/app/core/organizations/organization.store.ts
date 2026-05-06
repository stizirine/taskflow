import { computed, inject } from '@angular/core';
import { signalStore, withComputed, withMethods, withState, patchState } from '@ngrx/signals';
import { tapResponse } from '@ngrx/operators';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { of, pipe, switchMap, tap } from 'rxjs';

import { APP_ERROR_KEYS, type AppErrorKey } from '@core/errors/app-error-keys';
import { OrganizationService } from './organization.service';
import { InvitationsService } from '@core/invitations/invitations.service';
import { type Organization, type OrganizationCreate, OrgMemberRole } from './organization.models';
import type { InvitationCreateRequest } from '@core/invitations/invitation.models';

export interface OrganizationState {
  organizations: Organization[];
  loading: boolean;
  error: AppErrorKey | null;
  creating: boolean;
  inviteOrg: Organization | null;
}

const initialState: OrganizationState = {
  organizations: [],
  loading: true,
  error: null,
  creating: false,
  inviteOrg: null,
};

export const OrganizationStore = signalStore(
  { providedIn: 'root' },
  withState<OrganizationState>(initialState),
  withComputed((store) => ({
    hasOrganizations: computed(() => store.organizations().length > 0),
    isEmpty: computed(() => !store.loading() && store.organizations().length === 0),
    orgsCount: computed(() => store.organizations().length),
    isInviting: computed(() => store.inviteOrg() !== null),
  })),
  withMethods(
    (
      store,
      orgService = inject(OrganizationService),
      invitationsService = inject(InvitationsService),
    ) => ({
      loadOrganizationsEffect: rxMethod<void>(
        pipe(
          tap(() => patchState(store, { loading: true, error: null })),
          switchMap(() =>
            orgService.list().pipe(
              tapResponse({
                next: (organizations) =>
                  patchState(store, { organizations, loading: false, error: null }),
                error: (err) => {
                  console.error(err);
                  patchState(store, { loading: false, error: APP_ERROR_KEYS.ORGANIZATIONS_LOAD });
                },
              })
            )
          )
        )
      ),

      createOrganizationEffect: rxMethod<{ payload: OrganizationCreate; managerEmail?: string }>(
        pipe(
          tap(() => patchState(store, { creating: true })),
          switchMap(({ payload, managerEmail }) => {
            const normalized = {
              ...payload,
              slug: payload.slug.trim().toLowerCase().replace(/\s+/g, '-'),
            };
            return orgService.create(normalized).pipe(
              switchMap((org) => {
                patchState(store, (s) => ({
                  organizations: [...s.organizations, org],
                  creating: false,
                }));
                const email = managerEmail?.trim();
                if (!email) {
                  return of(void 0);
                }
                return invitationsService.inviteMember(org.slug, {
                  email,
                  role: OrgMemberRole.MANAGER,
                });
              }),
              tapResponse({
                next: () => patchState(store, { creating: false }),
                error: () => patchState(store, { creating: false }),
              })
            );
          })
        )
      ),

      inviteMemberEffect: rxMethod<{ orgSlug: string; payload: InvitationCreateRequest }>(
        pipe(
          switchMap(({ orgSlug, payload }) =>
            invitationsService.inviteMember(orgSlug, payload).pipe(
              tapResponse({
                next: () => patchState(store, { inviteOrg: null }),
                error: () => patchState(store, { inviteOrg: null }),
              })
            )
          )
        )
      ),

      loadOrganizations(): void {
        this.loadOrganizationsEffect();
      },

      createOrganization(payload: OrganizationCreate, managerEmail?: string): void {
        this.createOrganizationEffect({ payload, managerEmail });
      },

      inviteMember(orgSlug: string, payload: InvitationCreateRequest): void {
        this.inviteMemberEffect({ orgSlug, payload });
      },

      openInvite(org: Organization): void {
        patchState(store, { inviteOrg: org });
      },

      closeInvite(): void {
        patchState(store, { inviteOrg: null });
      },
    }),
  ),
);
