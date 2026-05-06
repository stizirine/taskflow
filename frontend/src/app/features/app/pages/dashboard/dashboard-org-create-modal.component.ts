import { Component, inject, input, output } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TranslocoPipe } from '@ngneat/transloco';
import { ModalComponent } from '@shared/ui/modal/modal.component';
import { slugFromName } from '@shared/utils/slug.util';

export interface OrgCreatePayload {
  name: string;
  slug: string;
  description?: string;
}

@Component({
  selector: 'app-dashboard-org-create-modal',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoPipe, ModalComponent],
  template: `
    @if (visible()) {
      <app-modal
        [title]="'dashboard.orgs.create' | transloco"
        (closed)="onCancel()"
      >
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
          <div class="space-y-1.5">
            <label for="org-name" class="block text-xs font-medium text-slate-200">
              {{ 'org.name' | transloco }}
            </label>
            <input
              id="org-name"
              type="text"
              formControlName="name"
              class="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
              [placeholder]="'org.namePlaceholder' | transloco"
              (input)="onNameInput()"
            />
          </div>
          <div class="space-y-1.5">
            <label for="org-slug" class="block text-xs font-medium text-slate-200">
              {{ 'org.slug' | transloco }}
            </label>
            <input
              id="org-slug"
              type="text"
              formControlName="slug"
              class="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
              [placeholder]="'org.slugPlaceholder' | transloco"
            />
          </div>
          <div class="space-y-1.5">
            <label for="org-desc" class="block text-xs font-medium text-slate-200">
              {{ 'org.description' | transloco }}
            </label>
            <textarea
              id="org-desc"
              formControlName="description"
              rows="2"
              class="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50 resize-none"
            ></textarea>
          </div>
          <div class="flex gap-3 pt-2">
            <button
              type="button"
              class="flex-1 rounded-xl border border-slate-600 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors"
              (click)="onCancel()"
            >
              {{ 'common.cancel' | transloco }}
            </button>
            <button
              type="submit"
              class="flex-1 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-300 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              [disabled]="form.invalid || loading()"
            >
              <span class="inline-flex items-center justify-center gap-2">
                @if (loading()) {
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
  `,
})
export class DashboardOrgCreateModalComponent {
  readonly visible = input.required<boolean>();
  readonly loading = input.required<boolean>();

  readonly cancelled = output<void>();
  readonly submitted = output<OrgCreatePayload>();

  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(1)]],
    slug: ['', [Validators.required, Validators.minLength(1), Validators.pattern(/^[a-z0-9-]+$/)]],
    description: [''],
  });

  onNameInput(): void {
    const name = this.form.get('name')?.value ?? '';
    const slugControl = this.form.get('slug');
    if (name && slugControl && !slugControl.dirty) {
      slugControl.setValue(slugFromName(name));
    }
  }

  onCancel(): void {
    this.cancelled.emit();
  }

  onSubmit(): void {
    if (this.form.invalid || this.loading()) return;
    const { name, slug, description } = this.form.getRawValue();
    this.submitted.emit({
      name,
      slug,
      description: description || undefined,
    });
  }
}

