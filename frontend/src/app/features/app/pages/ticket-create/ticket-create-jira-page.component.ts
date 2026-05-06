import { Component, OnInit, inject, input } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@ngneat/transloco';

import {
  TICKET_PRIORITY_OPTIONS,
  TICKET_TYPE_OPTIONS,
  TicketPriority,
  TicketType,
} from '@core/tickets/ticket.models';
import { TicketStore } from '@core/tickets/ticket.store';

@Component({
  selector: 'app-ticket-create-jira-page',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoPipe],
  template: `
    <div class="flex-1 px-6 py-6">
      <header class="mb-6">
        <p class="text-xs uppercase tracking-[0.16em] text-slate-500 mb-1">
          {{ 'tickets.create.breadcrumb' | transloco }}
        </p>
        <h1 class="text-2xl font-semibold text-slate-50">
          {{ 'tickets.create.title' | transloco }}
        </h1>
        <p class="mt-1 text-sm text-slate-400">
          {{ 'tickets.create.helper' | transloco }}
        </p>
      </header>

      <section
        class="mx-auto max-w-4xl rounded-2xl border border-slate-700/80 bg-slate-950/60 px-6 py-6 shadow-[0_18px_45px_rgba(0,0,0,0.6)]"
      >
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <label class="block text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                {{ 'tickets.fields.type' | transloco }}
              </label>
              <select
                formControlName="type"
                class="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-slate-50 focus:border-amber-400 focus:outline-none"
              >
                @for (opt of typeOptions; track opt.value) {
                  <option [ngValue]="opt.value">
                    {{ opt.labelKey | transloco }}
                  </option>
                }
              </select>
            </div>

            <div class="space-y-1.5">
              <label class="block text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                {{ 'tickets.fields.priority' | transloco }}
              </label>
              <select
                formControlName="priority"
                class="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-slate-50 focus:border-amber-400 focus:outline-none"
              >
                @for (opt of priorityOptions; track opt.value) {
                  <option [ngValue]="opt.value">
                    {{ opt.labelKey | transloco }}
                  </option>
                }
              </select>
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="block text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
              {{ 'tickets.fields.summary' | transloco }}
            </label>
            <input
              type="text"
              formControlName="title"
              class="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              [placeholder]="'tickets.fields.summaryPlaceholder' | transloco"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
              {{ 'tickets.fields.description' | transloco }}
            </label>
            <textarea
              rows="5"
              formControlName="description"
              class="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              [placeholder]="'tickets.fields.descriptionPlaceholder' | transloco"
            ></textarea>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="space-y-1.5">
              <label class="block text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                {{ 'tickets.fields.storyPoints' | transloco }}
              </label>
              <input
                type="number"
                min="0"
                formControlName="story_points"
                class="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-slate-50 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div class="space-y-1.5">
              <label class="block text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                {{ 'tickets.fields.dueDate' | transloco }}
              </label>
              <input
                type="date"
                formControlName="due_date"
                class="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-slate-50 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div class="space-y-1.5">
              <label class="block text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                {{ 'tickets.fields.labels' | transloco }}
              </label>
              <input
                type="text"
                class="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                [placeholder]="'tickets.fields.labelsPlaceholder' | transloco"
              />
            </div>
          </div>

          <div class="flex justify-end gap-3 pt-4">
            <button
              type="button"
              class="rounded-xl border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
              (click)="onCancel()"
            >
              {{ 'common.cancel' | transloco }}
            </button>
            <button
              type="submit"
              class="rounded-xl bg-amber-400 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-300 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              [disabled]="form.invalid || store.creating()"
            >
              {{ 'tickets.create.submit' | transloco }}
            </button>
          </div>
        </form>
      </section>
    </div>
  `,
})
export class TicketCreateJiraPageComponent implements OnInit {
  projectId = input.required<string>();
  title = input<string>('');

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  protected readonly store = inject(TicketStore);

  protected form!: FormGroup;

  protected readonly typeOptions = TICKET_TYPE_OPTIONS;
  protected readonly priorityOptions = TICKET_PRIORITY_OPTIONS;

  ngOnInit(): void {
    this.form = this.fb.group({
      type: [TicketType.TASK, [Validators.required]],
      priority: [TicketPriority.MEDIUM, [Validators.required]],
      title: [this.title(), [Validators.required, Validators.minLength(3)]],
      description: [''],
      story_points: [null],
      due_date: [''],
    });
  }

  protected onSubmit(): void {
    const pid = this.projectId();
    if (this.form.invalid || !pid) {
      return;
    }
    const { type, priority, title, description, story_points, due_date } = this.form.value;

    this.store.createTicket({
      projectId: pid,
      payload: {
        type: type as TicketType,
        priority: priority as TicketPriority,
        title: (title as string).trim(),
        description: (description as string) || null,
        story_points: (story_points as number | null) ?? null,
        due_date: (due_date as string) || null,
      },
    });

    this.router.navigate(['/app', 'projects', pid]);
  }

  protected onCancel(): void {
    const pid = this.projectId();
    if (pid) {
      this.router.navigate(['/app', 'projects', pid, 'backlog']);
    } else {
      this.router.navigate(['/app']);
    }
  }
}

