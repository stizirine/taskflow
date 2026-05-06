import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@ngneat/transloco';
import { AuthStore } from '@core/auth/auth.store';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, TranslocoPipe, ReactiveFormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-950 text-slate-50 px-4">
      <div class="w-full max-w-md space-y-6">
        <a routerLink="/" class="inline-flex items-center gap-2 text-slate-400 hover:text-slate-50 transition-colors mb-2">
          <span
            class="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-linear-to-tr from-amber-400 via-amber-300 to-emerald-300 text-sm font-semibold text-slate-950"
          >
            TF
          </span>
          <span class="text-sm font-semibold">{{ 'common.appName' | transloco }}</span>
        </a>

        <div class="space-y-2">
          <h1 class="text-2xl font-semibold tracking-tight text-slate-50">
            {{ 'auth.login.title' | transloco }}
          </h1>
          <p class="text-sm text-slate-400">
            {{ 'auth.login.subtitle' | transloco }}
          </p>
        </div>

        <form
          [formGroup]="form"
          class="space-y-4"
          (ngSubmit)="onSubmit()"
          novalidate
        >
          <div class="space-y-1.5">
            <label for="email" class="block text-xs font-medium text-slate-200">
              {{ 'auth.login.emailLabel' | transloco }}
            </label>
            <input
              id="email"
              type="email"
              formControlName="email"
              class="w-full rounded-xl bg-slate-900/80 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50 transition-colors"
              [placeholder]="'auth.login.emailPlaceholder' | transloco"
            />
            @if (form.get('email')?.invalid && form.get('email')?.touched) {
              <p class="text-[11px] text-rose-400">{{ 'auth.login.emailInvalid' | transloco }}</p>
            }
          </div>

          <div class="space-y-1.5">
            <label for="password" class="block text-xs font-medium text-slate-200">
              {{ 'auth.login.passwordLabel' | transloco }}
            </label>
            <input
              id="password"
              [type]="showPassword() ? 'text' : 'password'"
              formControlName="password"
              class="w-full rounded-xl bg-slate-900/80 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50 transition-colors"
              [placeholder]="'auth.login.passwordPlaceholder' | transloco"
            />
            @if (form.get('password')?.invalid && form.get('password')?.touched) {
              <p class="text-[11px] text-rose-400">{{ 'auth.login.passwordRequired' | transloco }}</p>
            }
          </div>

          <button
            type="submit"
            class="w-full inline-flex items-center justify-center rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_30px_rgba(250,204,21,0.3)] hover:bg-amber-300 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            [disabled]="form.invalid || loading()"
          >
            {{ loading() ? ('auth.login.submitting' | transloco) : ('auth.login.submit' | transloco) }}
          </button>
        </form>

        @if (errorKey(); as error) {
          <p class="text-sm text-rose-400">
            {{ error | transloco }}
          </p>
        }

        <p class="text-sm text-center text-slate-400">
          {{ 'auth.login.noAccount' | transloco }}
          <a routerLink="/register" class="text-amber-400 hover:text-amber-300 font-medium ml-1">
            {{ 'auth.login.goToRegister' | transloco }}
          </a>
        </p>
      </div>
    </div>
  `
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authStore = inject(AuthStore);

  protected readonly showPassword = signal(false);
  protected readonly loading = this.authStore.loading;
  protected readonly errorKey = this.authStore.error;

  readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  onSubmit(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }

    const { email, password } = this.form.getRawValue();
    this.authStore.login({
      email: email ?? '',
      password: password ?? ''
    });
  }
}

