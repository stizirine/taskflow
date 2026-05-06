import { Component, effect, inject, input } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@ngneat/transloco';
import { tap } from 'rxjs';

import { InvitationsService } from '@core/invitations/invitations.service';
import { SkeletonComponent } from '@shared/ui/skeleton/skeleton.component';
import { ListItemSkeletonComponent } from '@shared/ui/skeleton/list-item-skeleton.component';

@Component({
  selector: 'app-accept-invitation',
  standalone: true,
  imports: [RouterLink, TranslocoPipe, ReactiveFormsModule, SkeletonComponent, ListItemSkeletonComponent],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-950 text-slate-50 px-4">
      <div class="w-full max-w-md space-y-6">
        <a routerLink="/" class="inline-flex items-center gap-2 text-slate-400 hover:text-slate-50 transition-colors mb-2">
          <span
            class="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-linear-to-tr from-amber-400 via-amber-300 to-emerald-300 text-sm font-semibold text-slate-950"
          >
            TF
          </span>
          <span class="text-sm font-semibold">TaskFlow Pro</span>
        </a>

        <div class="space-y-1">
          <h1 class="text-2xl font-semibold tracking-tight text-slate-50">
            {{ 'invitation.accept.title' | transloco }}
          </h1>
          <p class="text-sm text-slate-400">
            @if (orgName) {
              {{ 'invitation.accept.subtitleWithOrg' | transloco : { org: orgName } }}
            } @else {
              {{ 'invitation.accept.subtitle' | transloco }}
            }
          </p>
        </div>

        @if (loading) {
          <div class="mt-5 space-y-4">
            <app-skeleton width="60%" height="1.25rem"></app-skeleton>
            <div class="space-y-2">
              <app-skeleton height="2.5rem"></app-skeleton>
              <app-skeleton height="2.5rem"></app-skeleton>
            </div>
            <app-list-item-skeleton [items]="2" [compact]="true"></app-list-item-skeleton>
          </div>
        } @else if (loadError) {
          <p class="text-sm text-rose-400">
            {{ 'invitation.accept.invalid' | transloco }}
          </p>
        } @else {
          <form
            [formGroup]="form"
            class="space-y-4"
            (ngSubmit)="onSubmit()"
            novalidate
          >
            <div class="grid grid-cols-2 gap-3">
              <div class="space-y-1.5">
                <label for="firstName" class="block text-xs font-medium text-slate-200">
                  {{ 'auth.register.firstName' | transloco }}
                </label>
                <input
                  id="firstName"
                  type="text"
                  formControlName="firstName"
                  class="w-full rounded-xl bg-slate-900/80 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50 transition-colors"
                />
              </div>
              <div class="space-y-1.5">
                <label for="lastName" class="block text-xs font-medium text-slate-200">
                  {{ 'auth.register.lastName' | transloco }}
                </label>
                <input
                  id="lastName"
                  type="text"
                  formControlName="lastName"
                  class="w-full rounded-xl bg-slate-900/80 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50 transition-colors"
                />
              </div>
            </div>

            <div class="space-y-1.5">
              <label for="password" class="block text-xs font-medium text-slate-200">
                {{ 'auth.register.password' | transloco }}
              </label>
              <input
                id="password"
                type="password"
                formControlName="password"
                class="w-full rounded-xl bg-slate-900/80 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50 transition-colors"
              />
            </div>

            <div class="space-y-1.5">
              <label for="confirmPassword" class="block text-xs font-medium text-slate-200">
                {{ 'auth.register.passwordConfirm' | transloco }}
              </label>
              <input
                id="confirmPassword"
                type="password"
                formControlName="confirmPassword"
                class="w-full rounded-xl bg-slate-900/80 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50 transition-colors"
              />
              @if (passwordsMismatch) {
                <p class="text-xs text-rose-400">
                  {{ 'auth.register.passwordMismatch' | transloco }}
                </p>
              }
            </div>

            <button
              type="submit"
              class="w-full inline-flex items-center justify-center rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_30px_rgba(250,204,21,0.3)] hover:bg-amber-300 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              [disabled]="form.invalid || passwordsMismatch || submitting"
            >
              {{ submitting ? ('invitation.accept.submitting' | transloco) : ('invitation.accept.submit' | transloco) }}
            </button>

            @if (submitError) {
              <p class="text-sm text-rose-400">
                {{ 'invitation.accept.error' | transloco }}
              </p>
            }
          </form>
        }
      </div>
    </div>
  `,
})
export class AcceptInvitationComponent {
  token = input.required<string>();

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly invitationsService = inject(InvitationsService);

  protected orgName: string | null = null;
  protected loading = true;
  protected loadError = false;
  protected submitting = false;
  protected submitError = false;

  readonly form = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(1)]],
    lastName: ['', [Validators.required, Validators.minLength(1)]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required, Validators.minLength(8)]],
  });

  private readonly loadInvitationEffect = effect(() => {
    const tokenValue = this.token();
    if (!tokenValue) {
      this.loadError = true;
      this.loading = false;
      return;
    }

    this.invitationsService
      .getInvitation(tokenValue)
      .pipe(
        tap({
          next: (invitation) => {
            this.orgName = invitation.organization_name;
            this.loading = false;
          },
          error: () => {
            this.loadError = true;
            this.loading = false;
          },
        }),
      )
      .subscribe();
  });

  protected get passwordsMismatch(): boolean {
    const { password, confirmPassword } = this.form.getRawValue();
    return !!password && !!confirmPassword && password !== confirmPassword;
  }

  protected onSubmit(): void {
    const tokenValue = this.token();
    if (
      this.form.invalid ||
      this.passwordsMismatch ||
      this.submitting ||
      this.loadError ||
      !tokenValue
    ) {
      return;
    }

    this.submitting = true;
    this.submitError = false;

    const { firstName, lastName, password } = this.form.getRawValue();

    this.invitationsService
      .acceptInvitation(tokenValue, {
        first_name: firstName,
        last_name: lastName,
        password,
      })
      .pipe(
        tap({
          next: () => {
            this.submitting = false;
            void this.router.navigate(['/account/login']);
          },
          error: () => {
            this.submitting = false;
            this.submitError = true;
          },
        }),
      )
      .subscribe();
  }
}

