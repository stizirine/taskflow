import { Component, EventEmitter, input, output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { TranslocoPipe } from '@ngneat/transloco';

import type { Ticket } from '@core/tickets/ticket.models';
import type { Comment } from '@core/comments/comment.models';

@Component({
  selector: 'app-ticket-detail-main',
  standalone: true,
  imports: [TranslocoPipe, ReactiveFormsModule, DatePipe],
  template: `
    <div class="flex-1 px-6 py-5 space-y-5" [formGroup]="ticketForm()">
      <!-- Title -->
      <div class="space-y-1.5">
        <input
          type="text"
          formControlName="title"
          class="w-full bg-transparent border-0 px-0 py-1 text-lg font-semibold text-slate-50 placeholder:text-slate-500 focus:ring-0 focus:outline-none border-b border-transparent focus:border-amber-400/50"
          [placeholder]="'tickets.fields.titlePlaceholder' | transloco"
        />
      </div>

      <!-- Description -->
      <div class="space-y-1.5">
        <label class="block text-xs font-medium text-slate-400">
          {{ 'tickets.fields.description' | transloco }}
        </label>
        <textarea
          rows="4"
          formControlName="description"
          class="w-full rounded-xl bg-slate-800/50 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
          [placeholder]="'tickets.fields.descriptionPlaceholder' | transloco"
        ></textarea>
      </div>

      <!-- Subtasks -->
      <div class="border-t border-slate-700/70 pt-4" [formGroup]="subtaskForm()">
        <h4 class="text-xs font-semibold text-slate-300 mb-2">
          {{ 'tickets.subtasks.title' | transloco }}
        </h4>

        <form class="mb-3 flex gap-2" (ngSubmit)="createSubtask.emit()">
          <input
            type="text"
            formControlName="title"
            class="flex-1 rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
            [placeholder]="'tickets.subtasks.quickPlaceholder' | transloco"
          />
          <button
            type="submit"
            class="rounded-xl bg-slate-700 px-3 py-2 text-[11px] font-semibold text-slate-50 hover:bg-slate-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            [disabled]="subtaskForm().invalid"
          >
            +
          </button>
        </form>

        @if (!subtasks()?.length) {
          <p class="text-[11px] text-slate-400 mb-2">
            {{ 'tickets.subtasks.empty' | transloco }}
          </p>
        } @else {
          <ul class="space-y-1 max-h-32 overflow-y-auto pr-1 mb-4">
            @for (st of subtasks(); track st.id) {
              <li
                class="text-[11px] text-slate-200 border border-slate-700/80 rounded-lg px-2 py-1.5 bg-slate-900/70 flex items-center justify-between gap-2"
              >
                <span class="truncate">
                  {{ st.key }} — {{ st.title }}
                </span>
                <span class="shrink-0 text-[10px] text-slate-500">
                  {{ 'tickets.status.' + st.status | transloco }}
                </span>
              </li>
            }
          </ul>
        }
      </div>

      <!-- Comments -->
      <div class="border-t border-slate-700/70 pt-4" [formGroup]="commentForm()">
        <h4 class="text-xs font-semibold text-slate-300 mb-2">
          {{ 'comments.title' | transloco }}
        </h4>

        <form class="mb-3 flex gap-2" (ngSubmit)="submitComment.emit()">
          <input
            type="text"
            formControlName="body"
            class="flex-1 rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
            [placeholder]="'comments.placeholder' | transloco"
          />
          <button
            type="submit"
            class="rounded-xl bg-slate-700 px-3 py-2 text-[11px] font-semibold text-slate-50 hover:bg-slate-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            [disabled]="commentForm().invalid || commentsLoading()"
          >
            {{ 'comments.submit' | transloco }}
          </button>
        </form>

        @if (commentsLoading()) {
          <div class="space-y-1">
            <div class="h-6 w-24 rounded-full bg-slate-800 animate-pulse"></div>
            <div class="h-6 w-32 rounded-full bg-slate-800 animate-pulse"></div>
          </div>
        } @else if (!comments()?.length) {
          <p class="text-[11px] text-slate-400">
            {{ 'comments.empty' | transloco }}
          </p>
        } @else {
          <ul class="space-y-1 max-h-40 overflow-y-auto pr-1">
            @for (c of comments(); track c.id) {
              <li
                class="text-[11px] text-slate-200 border border-slate-700/80 rounded-lg px-2 py-1.5 bg-slate-900/70"
              >
                <p class="whitespace-pre-line">
                  {{ c.body }}
                </p>
                <p class="mt-1 text-[10px] text-slate-500">
                  {{ c.created_at | date:'short' }}
                </p>
              </li>
            }
          </ul>
        }
      </div>
    </div>
  `,
})
export class TicketDetailMainComponent {
  ticketForm = input.required<FormGroup>();
  subtaskForm = input.required<FormGroup>();
  commentForm = input.required<FormGroup>();

  subtasks = input<Pick<Ticket, 'id' | 'key' | 'title' | 'status'>[] | null>([]);
  comments = input<Comment[] | null>([]);
  commentsLoading = input<boolean>(false);

  createSubtask = output<void>();
  submitComment = output<void>();
}

