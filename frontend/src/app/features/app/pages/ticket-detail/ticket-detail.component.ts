import { Component, EventEmitter, OnInit, computed, effect, inject, input, output } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoPipe } from '@ngneat/transloco';

import { TicketStore } from '@core/tickets/ticket.store';
import { CommentStore } from '@core/comments/comment.store';
import { EpicStore } from '@core/epics/epic.store';
import { MemberStore } from '@core/members/member.store';
import { SprintStore } from '@core/sprints/sprint.store';
import { TicketDetailMainComponent } from './ticket-detail-main.component';
import { TicketDetailSidebarComponent } from './ticket-detail-sidebar.component';
import { TicketDetailSkeletonComponent } from './ticket-detail-skeleton.component';
import {
  TicketPriority,
  TicketStatus,
  TicketType,
  TICKET_PRIORITY_OPTIONS,
  TICKET_STATUS_OPTIONS,
  TICKET_TYPE_OPTIONS,
} from '@core/tickets/ticket.models';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  imports: [
    TranslocoPipe,
    ReactiveFormsModule,
    FormsModule,
    TicketDetailSkeletonComponent,
    TicketDetailMainComponent,
    TicketDetailSidebarComponent,
  ],
  template: `
    @if (!ticket()) {
      <app-ticket-detail-skeleton />
    } @else if (ticket(); as ticket) {
      <section class="rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl overflow-hidden">
        <!-- Header -->
        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-700/80 bg-slate-800/30">
          <div class="flex items-center gap-3">
            <span class="inline-flex items-center justify-center h-6 w-6 rounded bg-slate-700 text-[10px] font-bold text-slate-200">
              {{ getTypeIcon(ticket.type) }}
            </span>
            <span class="font-mono text-sm font-medium text-amber-400">{{ ticket.key }}</span>
          </div>
          <button
            type="button"
            class="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-600 text-xs text-slate-300 hover:bg-slate-700 hover:text-slate-100 transition-colors"
            (click)="onClose()"
          >
            ✕
          </button>
        </div>

        <form [formGroup]="form" class="flex flex-col lg:flex-row">
          <app-ticket-detail-main
            [ticketForm]="form"
            [subtaskForm]="subtaskForm"
            [commentForm]="commentForm"
            [subtasks]="subtasks()"
            [comments]="comments()"
            [commentsLoading]="commentsLoading()"
            (createSubtask)="onCreateSubtask()"
            (submitComment)="onSubmitComment()"
          ></app-ticket-detail-main>

          <app-ticket-detail-sidebar
            [form]="form"
            [typeOptions]="typeOptions"
            [statusOptions]="statusOptions"
            [priorityOptions]="priorityOptions"
            [epics]="epicOptions()"
            [members]="memberStore.sortedMembers()"
            [sprints]="sprintStore.sprints()"
            [assignee]="assignee()"
            [reporter]="reporter()"
            [createdAt]="ticket.created_at"
            [updatedAt]="ticket.updated_at"
            [updating]="store.updating()"
            (changeSprint)="onChangeSprint($event)"
            (save)="onSubmit()"
          ></app-ticket-detail-sidebar>
        </form>
      </section>
    } @else {
      <section class="rounded-xl border border-dashed border-slate-700/80 bg-slate-900/30 px-6 py-4">
        <p class="text-xs text-slate-400">
          {{ 'tickets.noSelection' | transloco }}
        </p>
      </section>
    }
  `,
})
export class TicketDetailComponent implements OnInit {
  ticketId = input.required<string>();
  closed = output<void>();

  protected readonly store = inject(TicketStore);
  protected readonly commentStore = inject(CommentStore);
  protected readonly epicStore = inject(EpicStore);
  protected readonly memberStore = inject(MemberStore);
  protected readonly sprintStore = inject(SprintStore);
  private readonly fb = inject(FormBuilder);

  protected readonly typeOptions = TICKET_TYPE_OPTIONS;
  protected readonly statusOptions = TICKET_STATUS_OPTIONS;
  protected readonly priorityOptions = TICKET_PRIORITY_OPTIONS;

  protected form!: FormGroup;
  protected commentForm!: FormGroup;
  protected subtaskForm!: FormGroup;

  protected readonly ticket = computed(() => {
    const id = this.ticketId();
    return this.store.allLoadedTickets().find((t) => t.id === id) ?? null;
  });

  protected readonly epicOptions = computed(() => {
    const t = this.ticket();
    if (!t) {
      return [];
    }
    return this.epicStore.epics().filter((e) => e.project_id === t.project_id);
  });

  protected readonly subtasks = computed(() =>
    this.store.tickets().filter((t) => t.parent_ticket_id === this.ticketId()),
  );

  protected readonly comments = computed(() => this.commentStore.comments());
  protected readonly commentsLoading = computed(() => this.commentStore.loading());

  protected readonly assignee = computed(() => {
    const ticket = this.ticket();
    if (!ticket?.assignee_id) return null;
    return this.memberStore.sortedMembers().find((m) => m.user_id === ticket.assignee_id) ?? null;
  });

  protected readonly reporter = computed(() => {
    const ticket = this.ticket();
    if (!ticket?.reporter_id) return null;
    return this.memberStore.sortedMembers().find((m) => m.user_id === ticket.reporter_id) ?? null;
  });

  private readonly ticketEffect = effect(() => {
    const ticketId = this.ticketId();
    if (!this.form || !ticketId) {
      return;
    }
    this.patchFormFromTicket();
    this.commentStore.loadForTicket(ticketId);

    const ticket = this.ticket();
    if (ticket && ticket.project_id) {
      this.memberStore.loadByProject(ticket.project_id);
    }
  });

  protected get ticketValue() {
    return this.ticket();
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      title: ['', [Validators.required]],
      description: [''],
      type: [TicketType.TASK, [Validators.required]],
      status: [TicketStatus.TODO, [Validators.required]],
      priority: [TicketPriority.MEDIUM, [Validators.required]],
      story_points: [null],
      assignee_id: [''],
      epic_id: [null],
      sprint_id: [''],
    });

    this.commentForm = this.fb.group({
      body: ['', [Validators.required]],
    });

    this.subtaskForm = this.fb.group({
      title: ['', [Validators.required]],
    });

    this.patchFormFromTicket();
  }

  protected onSubmit(): void {
    const ticket = this.ticket();
    if (!ticket || this.form.invalid) {
      return;
    }
    const { title, description, type, status, priority, story_points, assignee_id, epic_id } =
      this.form.value;
    this.store.updateTicket({
      ticketId: this.ticketId(),
      payload: {
        title: (title as string).trim(),
        description: (description as string) ?? null,
        type: type as TicketType,
        status: status as TicketStatus,
        priority: priority as TicketPriority,
        story_points: story_points as number | null,
        assignee_id: (assignee_id as string)?.trim() || null,
        epic_id: (epic_id as string) || null,
      },
    });
    this.closed.emit();
  }

  private patchFormFromTicket(): void {
    const ticket = this.ticket();
    if (!ticket || !this.form) {
      return;
    }
    this.form.patchValue({
      title: ticket.title,
      description: ticket.description ?? '',
      type: ticket.type,
      status: ticket.status,
      priority: ticket.priority,
      story_points: ticket.story_points,
      assignee_id: ticket.assignee_id ?? '',
      epic_id: ticket.epic_id,
      sprint_id: ticket.sprint_id ?? '',
    });
  }

  protected onClose(): void {
    this.closed.emit();
  }

  protected onSubmitComment(): void {
    if (this.commentForm.invalid) {
      return;
    }
    const ticketId = this.ticketId();
    if (!ticketId) {
      return;
    }
    const { body } = this.commentForm.value;
    this.commentStore.createForTicket({
      ticketId,
      payload: {
        body: (body as string).trim(),
      },
    });
    this.commentForm.reset({
      body: '',
    });
  }

  protected onCreateSubtask(): void {
    if (this.subtaskForm.invalid) {
      return;
    }
    const { title } = this.subtaskForm.value;
    const trimmed = (title as string).trim();
    const ticket = this.ticket();
    if (!trimmed || !ticket) {
      return;
    }
    this.store.createTicket({
      projectId: ticket.project_id,
      payload: {
        title: trimmed,
        type: TicketType.SUBTASK,
        parent_ticket_id: ticket.id,
      },
    });
    this.subtaskForm.reset({
      title: '',
    });
  }

  protected onChangeSprint(sprintId: string | null): void {
    const id = this.ticketId();
    const ticket = this.ticket();
    if (!id || !ticket) {
      return;
    }
    const value = (sprintId ?? '').toString().trim();
    this.store.moveTicketToSprint(id, value || null);

    setTimeout(() => {
      this.store.loadBacklog({ projectId: ticket.project_id, filters: {} });
      const currentSprintId = this.store.currentSprintId();
      if (currentSprintId) {
        this.store.loadSprintTickets(currentSprintId);
      }
    }, 300);
  }

  protected getTypeIcon(type: TicketType): string {
    const icons: Record<TicketType, string> = {
      [TicketType.EPIC]: '⚡',
      [TicketType.STORY]: '📖',
      [TicketType.TASK]: '✓',
      [TicketType.BUG]: '🐛',
      [TicketType.SUBTASK]: '○',
    };
    return icons[type] || '•';
  }

  protected getInitials(firstName: string | null, lastName: string | null): string {
    const f = (firstName || '').charAt(0).toUpperCase();
    const l = (lastName || '').charAt(0).toUpperCase();
    return f + l || '?';
  }
}

