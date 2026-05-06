import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TranslocoPipe } from '@ngneat/transloco';

import { LeadsService } from '@core/leads/leads.service';

@Component({
  selector: 'app-landing-contact',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoPipe],
  template: `
    <section id="contact" class="landing-contact">
      <div class="space-y-4 landing-contact-copy">
        <p class="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
          {{ 'landing.contact.badge' | transloco }}
        </p>
        <h2 class="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50">
          {{ 'landing.contact.title' | transloco }}
        </h2>
        <p class="text-sm sm:text-base text-slate-300 max-w-xl">
          {{ 'landing.contact.subtitle' | transloco }}
        </p>

        <ul class="mt-4 space-y-2 text-sm text-slate-300">
          <li class="flex items-center gap-2">
            <span class="h-1.5 w-1.5 rounded-full bg-amber-300"></span>
            <span>{{ 'landing.contact.point1' | transloco }}</span>
          </li>
          <li class="flex items-center gap-2">
            <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
            <span>{{ 'landing.contact.point2' | transloco }}</span>
          </li>
        </ul>
      </div>

      <form
        class="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-6 shadow-[0_0_70px_rgba(15,23,42,0.9)] space-y-5 landing-contact-form"
        [formGroup]="leadForm"
        (ngSubmit)="submitLeadForm()"
        novalidate
      >
        <div class="space-y-1">
          <label for="fullName" class="text-xs font-medium text-slate-200">
            {{ 'landing.contact.fullName.label' | transloco }}
          </label>
          <input
            id="fullName"
            type="text"
            formControlName="fullName"
            class="w-full rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-0"
            placeholder="Jane Dupont"
          />
          @if (leadForm.get('fullName')?.invalid && leadForm.get('fullName')?.touched) {
            <p class="text-[11px] text-rose-400">
              {{ 'landing.contact.fullName.error' | transloco }}
            </p>
          }
        </div>

        <div class="space-y-1">
          <label for="company" class="text-xs font-medium text-slate-200">
            {{ 'landing.contact.company.label' | transloco }}
          </label>
          <input
            id="company"
            type="text"
            formControlName="company"
            class="w-full rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-0"
            placeholder="Agence, startup, PME…"
          />
        </div>

        <div class="space-y-1">
          <label for="email" class="text-xs font-medium text-slate-200">
            {{ 'landing.contact.email.label' | transloco }}
          </label>
          <input
            id="email"
            type="email"
            formControlName="email"
            class="w-full rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-0"
            placeholder="vous@entreprise.com"
          />
          @if (leadForm.get('email')?.invalid && leadForm.get('email')?.touched) {
            <p class="text-[11px] text-rose-400">
              {{ 'landing.contact.email.error' | transloco }}
            </p>
          }
        </div>

        <div class="space-y-1">
          <label for="message" class="text-xs font-medium text-slate-200">
            {{ 'landing.contact.message.label' | transloco }}
          </label>
          <textarea
            id="message"
            rows="4"
            formControlName="message"
            class="w-full rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-0 resize-none"
            placeholder="Parlez-nous de votre équipe, de votre process actuel et de ce que vous souhaitez améliorer."
          ></textarea>
        </div>

        @if (successMessage()) {
          <p class="text-sm text-emerald-400 text-center">
            {{ 'landing.contact.success' | transloco }}
          </p>
        }
        @if (errorKey()) {
          <p class="text-sm text-rose-400 text-center">
            {{ errorKey() | transloco }}
          </p>
        }

        <button
          type="submit"
          class="mt-2 inline-flex w-full items-center justify-center rounded-full bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_40px_rgba(250,204,21,0.5)] hover:bg-amber-300 transition-colors disabled:cursor-not-allowed disabled:opacity-60"
          [disabled]="leadForm.invalid || loading()"
        >
          {{ loading() ? ('landing.contact.sending' | transloco) : ('landing.contact.submit' | transloco) }}
        </button>

        <p class="text-[11px] text-slate-400 text-center">
          {{ 'landing.contact.privacy' | transloco }}
        </p>
      </form>
    </section>
  `,
})
export class LandingContactComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly leadsService = inject(LeadsService);

  readonly loading = signal(false);
  readonly successMessage = signal(false);
  readonly errorKey = signal<string | null>(null);

  readonly leadForm = this.formBuilder.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    company: ['', [Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email]],
    message: ['', [Validators.maxLength(1000)]],
  });

  submitLeadForm(): void {
    if (this.leadForm.invalid) {
      this.leadForm.markAllAsTouched();
      return;
    }
    const raw = this.leadForm.getRawValue();
    this.loading.set(true);
    this.successMessage.set(false);
    this.errorKey.set(null);

    this.leadsService
      .create({
        full_name: raw.fullName,
        company: raw.company || '',
        email: raw.email,
        message: raw.message || '',
      })
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.successMessage.set(true);
          this.leadForm.reset();
        },
        error: () => {
          this.loading.set(false);
          this.errorKey.set('landing.contact.error');
        },
      });
  }
}
