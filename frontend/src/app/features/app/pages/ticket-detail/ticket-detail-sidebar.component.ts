import { Component, EventEmitter, input, output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { TranslocoPipe } from '@ngneat/transloco';

import {
  TicketPriority,
  TicketStatus,
  TicketType,
} from '@core/tickets/ticket.models';

@Component({
  selector: 'app-ticket-detail-sidebar',
  standalone: true,
  imports: [TranslocoPipe, ReactiveFormsModule, DatePipe],
  template: `
    <aside
      class="w-full lg:w-72 border-t lg:border-t-0 lg:border-l border-slate-700/80 bg-slate-800/20 px-5 py-5 space-y-4"
      [formGroup]="form()"
    >
      <!-- Status -->
      <div class="space-y-1.5">
        <label class="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
          {{ 'tickets.fields.status' | transloco }}
        </label>
        <select
          formControlName="status"
          class="w-full rounded-lg bg-slate-800 border border-slate-600 px-2.5 py-2 text-xs text-slate-50 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
        >
          @for (opt of statusOptions(); track opt.value) {
            <option [ngValue]="opt.value">
              {{ opt.labelKey | transloco }}
            </option>
          }
        </select>
      </div>

      <!-- Assignee -->
      <div class="space-y-1.5">
        <label class="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
          {{ 'tickets.fields.assignee' | transloco }}
        </label>
        <div class="relative">
          @if (assignee()) {
            <div
              class="flex items-center gap-2 rounded-lg bg-slate-800 border border-slate-600 px-2.5 py-2"
            >
              <div
                class="h-6 w-6 rounded-full bg-emerald-600 text-[10px] flex items-center justify-center text-slate-950 font-semibold"
              >
                {{ assigneeInitials() }}
              </div>
              <span class="text-xs text-slate-100 truncate flex-1">
                {{ assignee()?.first_name }} {{ assignee()?.last_name }}
              </span>
            </div>
          }
          <select
            formControlName="assignee_id"
            class="w-full rounded-lg bg-slate-800 border border-slate-600 px-2.5 py-2 text-xs text-slate-50 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
            [class.mt-1]="assignee()"
          >
            <option value="">
              {{ 'tickets.fields.unassigned' | transloco }}
            </option>
            @for (member of members(); track member.user_id) {
              <option [value]="member.user_id">
                {{ member.first_name }} {{ member.last_name }}
              </option>
            }
          </select>
        </div>
      </div>

      <!-- Reporter -->
      <div class="space-y-1.5">
        <label class="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
          {{ 'tickets.fields.reporter' | transloco }}
        </label>
        @if (reporter()) {
          <div
            class="flex items-center gap-2 rounded-lg bg-slate-800/50 border border-slate-700 px-2.5 py-2"
          >
            <div
              class="h-6 w-6 rounded-full bg-slate-600 text-[10px] flex items-center justify-center text-slate-200 font-semibold"
            >
              {{ reporterInitials() }}
            </div>
            <span class="text-xs text-slate-300 truncate">
              {{ reporter()?.first_name }} {{ reporter()?.last_name }}
            </span>
          </div>
        } @else {
          <p class="text-xs text-slate-500">
            {{ 'tickets.fields.noReporter' | transloco }}
          </p>
        }
      </div>

      <!-- Type -->
      <div class="space-y-1.5">
        <label class="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
          {{ 'tickets.fields.type' | transloco }}
        </label>
        <select
          formControlName="type"
          class="w-full rounded-lg bg-slate-800 border border-slate-600 px-2.5 py-2 text-xs text-slate-50 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
        >
          @for (opt of typeOptions(); track opt.value) {
            <option [ngValue]="opt.value">
              {{ opt.labelKey | transloco }}
            </option>
          }
        </select>
      </div>

      <!-- Priority -->
      <div class="space-y-1.5">
        <label class="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
          {{ 'tickets.fields.priority' | transloco }}
        </label>
        <select
          formControlName="priority"
          class="w-full rounded-lg bg-slate-800 border border-slate-600 px-2.5 py-2 text-xs text-slate-50 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
        >
          @for (opt of priorityOptions(); track opt.value) {
            <option [ngValue]="opt.value">
              {{ opt.labelKey | transloco }}
            </option>
          }
        </select>
      </div>

      <!-- Sprint -->
      <div class="space-y-1.5">
        <label class="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
          {{ 'sprints.title' | transloco }}
        </label>
        <select
          formControlName="sprint_id"
          class="w-full rounded-lg bg-slate-800 border border-slate-600 px-2.5 py-2 text-xs text-slate-50 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
          (change)="changeSprint.emit($any($event.target).value)"
        >
          <option value="">
            {{ 'backlog.title' | transloco }}
          </option>
          @for (sprint of sprints(); track sprint.id) {
            <option [value]="sprint.id">
              {{ sprint.name }}
            </option>
          }
        </select>
      </div>

      <!-- Epic -->
      <div class="space-y-1.5">
        <label class="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
          {{ 'tickets.fields.epic' | transloco }}
        </label>
        <select
          formControlName="epic_id"
          class="w-full rounded-lg bg-slate-800 border border-slate-600 px-2.5 py-2 text-xs text-slate-50 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
        >
          <option [ngValue]="null">
            {{ 'tickets.fields.noEpic' | transloco }}
          </option>
          @for (epic of epics(); track epic.id) {
            <option [ngValue]="epic.id">
              {{ epic.name }}
            </option>
          }
        </select>
      </div>

      <!-- Story Points -->
      <div class="space-y-1.5">
        <label class="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
          {{ 'tickets.fields.storyPoints' | transloco }}
        </label>
        <input
          type="number"
          formControlName="story_points"
          min="0"
          class="w-full rounded-lg bg-slate-800 border border-slate-600 px-2.5 py-2 text-xs text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
          placeholder="0"
        />
      </div>

      <!-- Created / Updated -->
      <div class="space-y-1 pt-2 border-t border-slate-700/50">
        <label class="block text-[10px] text-slate-500">
          {{ 'tickets.fields.created' | transloco }}
        </label>
        <p class="text-xs text-slate-400">
          {{ createdAt() | date:'medium' }}
        </p>
      </div>

      @if (updatedAt()) {
        <div class="space-y-1">
          <label class="block text-[10px] text-slate-500">
            {{ 'tickets.fields.updated' | transloco }}
          </label>
          <p class="text-xs text-slate-400">
            {{ updatedAt() | date:'medium' }}
          </p>
        </div>
      }

      <!-- Save button -->
      <div class="pt-3">
        <button
          type="button"
          class="w-full rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-300 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          [disabled]="form().invalid || updating()"
          (click)="save.emit()"
        >
          {{ 'tickets.save' | transloco }}
        </button>
      </div>
    </aside>
  `,
})
export class TicketDetailSidebarComponent {
  form = input.required<FormGroup>();

  typeOptions = input<ReadonlyArray<{ value: TicketType; labelKey: string }>>([]);
  statusOptions = input<ReadonlyArray<{ value: TicketStatus; labelKey: string }>>([]);
  priorityOptions = input<ReadonlyArray<{ value: TicketPriority; labelKey: string }>>([]);

  epics = input<any[]>([]);
  members = input<any[]>([]);
  sprints = input<any[]>([]);

  assignee = input<any | null>(null);
  reporter = input<any | null>(null);

  createdAt = input<string | null>(null);
  updatedAt = input<string | null>(null);

  updating = input<boolean>(false);

  changeSprint = output<string | null>();
  save = output<void>();

  protected assigneeInitials(): string {
    const a = this.assignee();
    if (!a) return '?';
    const f = (a.first_name || '').charAt(0).toUpperCase();
    const l = (a.last_name || '').charAt(0).toUpperCase();
    return (f + l) || '?';
  }

  protected reporterInitials(): string {
    const r = this.reporter();
    if (!r) return '?';
    const f = (r.first_name || '').charAt(0).toUpperCase();
    const l = (r.last_name || '').charAt(0).toUpperCase();
    return (f + l) || '?';
  }
}

