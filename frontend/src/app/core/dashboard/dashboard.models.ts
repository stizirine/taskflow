import { Ticket } from '@core/tickets/ticket.models';

export interface TicketStatusCount {
  status: string;
  count: number;
}

export interface DashboardStats {
  total_tickets: number;
  my_tickets_count: number;
  tickets_by_status: TicketStatusCount[];
  active_sprints_count: number;
  overdue_tickets_count: number;
}

export interface MyTicketsResponse {
  items: Ticket[];
  total: number;
}

export interface RecentActivityItem {
  ticket_id: string;
  ticket_key: string;
  ticket_title: string;
  project_id: string;
  updated_at: string;
}

export interface RecentActivityResponse {
  items: RecentActivityItem[];
}
