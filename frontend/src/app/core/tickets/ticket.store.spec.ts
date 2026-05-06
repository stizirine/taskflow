import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi, type Mocked } from 'vitest';

import { TicketStore } from './ticket.store';
import { TicketService } from './ticket.service';
import { Ticket, TicketType, TicketStatus, TicketPriority } from './ticket.models';

describe('TicketStore', () => {
  let store: InstanceType<typeof TicketStore>;
  let ticketServiceSpy: Mocked<
    Pick<TicketService, 'listBacklog' | 'listBySprint' | 'create' | 'createQuick' | 'update'>
  >;

  const mockTickets: Ticket[] = [
    {
      id: '1',
      key: 'TF-1',
      title: 'Backlog Ticket',
      type: TicketType.TASK,
      status: TicketStatus.TODO,
      priority: TicketPriority.MEDIUM,
      project_id: 'p1',
      sprint_id: null,
      assignee_id: null,
      reporter_id: null,
      epic_id: null,
      parent_ticket_id: null,
      due_date: null,
      position: 0,
      story_points: null,
      description: null,
      created_at: null,
      updated_at: null,
    },
    {
      id: '2',
      key: 'TF-2',
      title: 'Sprint Ticket',
      type: TicketType.STORY,
      status: TicketStatus.IN_PROGRESS,
      priority: TicketPriority.HIGH,
      project_id: 'p1',
      sprint_id: 's1',
      assignee_id: 'u1',
      reporter_id: null,
      epic_id: null,
      parent_ticket_id: null,
      due_date: null,
      position: 1,
      story_points: 5,
      description: 'Description',
      created_at: null,
      updated_at: null,
    },
  ];

  beforeEach(() => {
    ticketServiceSpy = {
      listBacklog: vi.fn(),
      listBySprint: vi.fn(),
      create: vi.fn(),
      createQuick: vi.fn(),
      update: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        TicketStore,
        { provide: TicketService, useValue: ticketServiceSpy },
      ],
    });

    store = TestBed.inject(TicketStore);
  });

  describe('initial state', () => {
    it('should have empty tickets', () => {
      expect(store.tickets()).toEqual([]);
    });

    it('should not be loading', () => {
      expect(store.loading()).toBe(false);
    });

    it('should have no error', () => {
      expect(store.error()).toBeNull();
    });

    it('should have empty sprint tickets', () => {
      expect(store.sprintTickets()).toEqual([]);
    });
  });

  describe('computed signals', () => {
    beforeEach(() => {
      ticketServiceSpy.listBacklog.mockReturnValue(of(mockTickets));
      store.loadBacklog({ projectId: 'p1' });
    });

    it('should compute hasTickets correctly', () => {
      expect(store.hasTickets()).toBe(true);
    });

    it('should compute ticketsCount correctly', () => {
      expect(store.ticketsCount()).toBe(2);
    });

    it('should compute backlogTickets correctly (only tickets without sprint_id)', () => {
      const backlog = store.backlogTickets();
      expect(backlog.length).toBe(1);
      expect(backlog[0].id).toBe('1');
      expect(backlog[0].sprint_id).toBeNull();
    });

    it('should compute backlogCount correctly', () => {
      expect(store.backlogCount()).toBe(1);
    });

    it('should compute hasBacklogTickets correctly', () => {
      expect(store.hasBacklogTickets()).toBe(true);
    });
  });

  describe('loadBacklog', () => {
    it('should load tickets successfully', () => {
      ticketServiceSpy.listBacklog.mockReturnValue(of(mockTickets));

      store.loadBacklog({ projectId: 'p1' });

      expect(store.loading()).toBe(false);
      expect(store.tickets()).toEqual(mockTickets);
      expect(store.currentProjectId()).toBe('p1');
      expect(ticketServiceSpy.listBacklog).toHaveBeenCalledWith('p1', undefined);
    });

    it('should handle load error', () => {
      ticketServiceSpy.listBacklog.mockReturnValue(throwError(() => new Error('Network error')));

      store.loadBacklog({ projectId: 'p1' });

      expect(store.loading()).toBe(false);
      expect(store.error()).toBe('tickets.loadError');
    });

    it('should pass filters to service', () => {
      const filters = { status: TicketStatus.TODO, priority: TicketPriority.HIGH };
      ticketServiceSpy.listBacklog.mockReturnValue(of([]));

      store.loadBacklog({ projectId: 'p1', filters });

      expect(ticketServiceSpy.listBacklog).toHaveBeenCalledWith('p1', filters);
    });
  });

  describe('loadSprintTickets', () => {
    const sprintTickets: Ticket[] = [mockTickets[1]];

    it('should load sprint tickets successfully', () => {
      ticketServiceSpy.listBySprint.mockReturnValue(of(sprintTickets));

      store.loadSprintTickets('s1');

      expect(store.sprintLoading()).toBe(false);
      expect(store.sprintTickets()).toEqual(sprintTickets);
      expect(store.currentSprintId()).toBe('s1');
    });

    it('should clear sprint tickets when loading different sprint', () => {
      ticketServiceSpy.listBySprint.mockReturnValue(of(sprintTickets));
      store.loadSprintTickets('s1');

      ticketServiceSpy.listBySprint.mockReturnValue(of([]));
      store.loadSprintTickets('s2');

      expect(store.currentSprintId()).toBe('s2');
    });

    it('should compute hasSprintTickets correctly', () => {
      ticketServiceSpy.listBySprint.mockReturnValue(of(sprintTickets));
      store.loadSprintTickets('s1');

      expect(store.hasSprintTickets()).toBe(true);
      expect(store.sprintTicketsCount()).toBe(1);
    });
  });

  describe('allLoadedTickets', () => {
    it('should combine backlog and sprint tickets without duplicates', () => {
      ticketServiceSpy.listBacklog.mockReturnValue(of(mockTickets));
      ticketServiceSpy.listBySprint.mockReturnValue(of([mockTickets[1]]));

      store.loadBacklog({ projectId: 'p1' });
      store.loadSprintTickets('s1');

      const allTickets = store.allLoadedTickets();
      expect(allTickets.length).toBe(2);
    });
  });

  describe('createTicket', () => {
    it('should add new ticket to store on success', () => {
      const newTicket: Ticket = {
        ...mockTickets[0],
        id: '3',
        key: 'TF-3',
        title: 'New Ticket',
      };
      ticketServiceSpy.create.mockReturnValue(of(newTicket));

      store.createTicket({
        projectId: 'p1',
        payload: { title: 'New Ticket', type: TicketType.TASK },
      });

      expect(store.creating()).toBe(false);
      expect(store.tickets()).toContain(newTicket);
    });

    it('should handle archived project error', () => {
      const error = { error: { code: 'PROJECT_ARCHIVED' } };
      ticketServiceSpy.create.mockReturnValue(throwError(() => error));

      store.createTicket({
        projectId: 'p1',
        payload: { title: 'New Ticket', type: TicketType.TASK },
      });

      expect(store.creating()).toBe(false);
      expect(store.error()).toBe('projects.archivedError');
    });
  });

  describe('updateTicket', () => {
    beforeEach(() => {
      ticketServiceSpy.listBacklog.mockReturnValue(of(mockTickets));
      store.loadBacklog({ projectId: 'p1' });
    });

    it('should update ticket in store on success', () => {
      const updatedTicket: Ticket = {
        ...mockTickets[0],
        title: 'Updated Title',
      };
      ticketServiceSpy.update.mockReturnValue(of(updatedTicket));

      store.updateTicket({
        ticketId: '1',
        payload: { title: 'Updated Title' },
      });

      expect(store.updating()).toBe(false);
      const found = store.tickets().find((t) => t.id === '1');
      expect(found?.title).toBe('Updated Title');
    });
  });

  describe('moveTicketToSprint', () => {
    beforeEach(() => {
      ticketServiceSpy.listBacklog.mockReturnValue(of(mockTickets));
      store.loadBacklog({ projectId: 'p1' });
    });

    it('should call updateTicket with sprint_id', () => {
      const updatedTicket: Ticket = {
        ...mockTickets[0],
        sprint_id: 's1',
      };
      ticketServiceSpy.update.mockReturnValue(of(updatedTicket));

      store.moveTicketToSprint('1', 's1');

      expect(ticketServiceSpy.update).toHaveBeenCalledWith('1', { sprint_id: 's1' });
    });

    it('should set sprint_id to null when moving to backlog', () => {
      const updatedTicket: Ticket = {
        ...mockTickets[1],
        sprint_id: null,
      };
      ticketServiceSpy.update.mockReturnValue(of(updatedTicket));

      store.moveTicketToSprint('2', null);

      expect(ticketServiceSpy.update).toHaveBeenCalledWith('2', { sprint_id: null });
    });
  });
});
