export enum TicketType {
  EPIC = 'EPIC',
  STORY = 'STORY',
  TASK = 'TASK',
  BUG = 'BUG',
  SUBTASK = 'SUBTASK',
}

export enum TicketStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  IN_REVIEW = 'IN_REVIEW',
  DONE = 'DONE',
}

export enum TicketPriority {
  HIGHEST = 'HIGHEST',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
  LOWEST = 'LOWEST',
}

export const TICKET_TYPE_OPTIONS = [
  { value: TicketType.EPIC, labelKey: 'tickets.type.EPIC' },
  { value: TicketType.STORY, labelKey: 'tickets.type.STORY' },
  { value: TicketType.TASK, labelKey: 'tickets.type.TASK' },
  { value: TicketType.BUG, labelKey: 'tickets.type.BUG' },
  { value: TicketType.SUBTASK, labelKey: 'tickets.type.SUBTASK' },
] as const;

export const TICKET_STATUS_OPTIONS = [
  { value: TicketStatus.TODO, labelKey: 'tickets.status.TODO' },
  { value: TicketStatus.IN_PROGRESS, labelKey: 'tickets.status.IN_PROGRESS' },
  { value: TicketStatus.IN_REVIEW, labelKey: 'tickets.status.IN_REVIEW' },
  { value: TicketStatus.DONE, labelKey: 'tickets.status.DONE' },
] as const;

export const TICKET_PRIORITY_OPTIONS = [
  { value: TicketPriority.HIGHEST, labelKey: 'tickets.priority.HIGHEST' },
  { value: TicketPriority.HIGH, labelKey: 'tickets.priority.HIGH' },
  { value: TicketPriority.MEDIUM, labelKey: 'tickets.priority.MEDIUM' },
  { value: TicketPriority.LOW, labelKey: 'tickets.priority.LOW' },
  { value: TicketPriority.LOWEST, labelKey: 'tickets.priority.LOWEST' },
] as const;

export interface Ticket {
  id: string;
  project_id: string;
  sprint_id: string | null;
  key: string;
  title: string;
  description: string | null;
  type: TicketType;
  status: TicketStatus;
  priority: TicketPriority;
  story_points: number | null;
  assignee_id: string | null;
  reporter_id: string | null;
  epic_id: string | null;
  parent_ticket_id: string | null;
  due_date: string | null;
  position: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface TicketQuickCreate {
  title: string;
}

export interface TicketCreate {
  title: string;
  description?: string | null;
  type?: TicketType;
  priority?: TicketPriority;
  assignee_id?: string | null;
  reporter_id?: string | null;
  story_points?: number | null;
  epic_id?: string | null;
  parent_ticket_id?: string | null;
  due_date?: string | null;
}

export interface TicketBacklogFilter {
  status?: TicketStatus;
  priority?: TicketPriority;
  q?: string;
  epic_id?: string | null;
}

export interface TicketUpdate {
  title?: string;
  description?: string | null;
  type?: TicketType;
  status?: TicketStatus;
  priority?: TicketPriority;
  assignee_id?: string | null;
  story_points?: number | null;
  epic_id?: string | null;
  parent_ticket_id?: string | null;
  due_date?: string | null;
   sprint_id?: string | null;
   position?: number | null;
}


