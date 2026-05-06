import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi, type Mocked } from 'vitest';

import { SprintStore } from './sprint.store';
import { SprintService } from './sprint.service';
import { Sprint, SprintStatus, SprintBurndownPoint, SprintVelocityPoint } from './sprint.models';

describe('SprintStore', () => {
  let store: InstanceType<typeof SprintStore>;
  let sprintServiceSpy: Mocked<
    Pick<SprintService, 'listByProject' | 'create' | 'update' | 'getBurndown' | 'getVelocity' | 'getCfd'>
  >;

  const mockSprints: Sprint[] = [
    {
      id: 's1',
      project_id: 'p1',
      name: 'Sprint 1',
      goal: 'Complete MVP',
      status: SprintStatus.ACTIVE,
      start_date: '2026-03-01',
      end_date: '2026-03-14',
      order: 0,
      created_at: null,
      updated_at: null,
    },
    {
      id: 's2',
      project_id: 'p1',
      name: 'Sprint 2',
      goal: null,
      status: SprintStatus.PLANNED,
      start_date: null,
      end_date: null,
      order: 1,
      created_at: null,
      updated_at: null,
    },
    {
      id: 's3',
      project_id: 'p1',
      name: 'Sprint 0',
      goal: 'Setup',
      status: SprintStatus.COMPLETED,
      start_date: '2026-02-15',
      end_date: '2026-02-28',
      order: 2,
      created_at: null,
      updated_at: null,
    },
  ];

  const mockBurndown: SprintBurndownPoint[] = [
    { date: '2026-03-01', remaining_story_points: 21 },
    { date: '2026-03-02', remaining_story_points: 18 },
    { date: '2026-03-03', remaining_story_points: 15 },
  ];

  const mockVelocity: SprintVelocityPoint[] = [
    { sprint_id: 's3', sprint_name: 'Sprint 0', completed_story_points: 18, total_story_points: 21 },
    { sprint_id: 's1', sprint_name: 'Sprint 1', completed_story_points: 8, total_story_points: 21 },
  ];

  beforeEach(() => {
    sprintServiceSpy = {
      listByProject: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      getBurndown: vi.fn(),
      getVelocity: vi.fn(),
      getCfd: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        SprintStore,
        { provide: SprintService, useValue: sprintServiceSpy },
      ],
    });

    store = TestBed.inject(SprintStore);
  });

  describe('initial state', () => {
    it('should have empty sprints', () => {
      expect(store.sprints()).toEqual([]);
    });

    it('should not be loading', () => {
      expect(store.loading()).toBe(false);
    });

    it('should have no error', () => {
      expect(store.error()).toBeNull();
    });

    it('should not be creating', () => {
      expect(store.creating()).toBe(false);
    });
  });

  describe('computed signals', () => {
    beforeEach(() => {
      sprintServiceSpy.listByProject.mockReturnValue(of(mockSprints));
      store.loadSprints({ projectId: 'p1' });
    });

    it('should compute hasSprints correctly', () => {
      expect(store.hasSprints()).toBe(true);
    });

    it('should compute sprintsCount correctly', () => {
      expect(store.sprintsCount()).toBe(3);
    });

    it('should compute plannedSprints correctly', () => {
      const planned = store.plannedSprints();
      expect(planned.length).toBe(1);
      expect(planned[0].status).toBe(SprintStatus.PLANNED);
    });

    it('should compute activeSprints correctly', () => {
      const active = store.activeSprints();
      expect(active.length).toBe(1);
      expect(active[0].status).toBe(SprintStatus.ACTIVE);
    });

    it('should compute completedSprints correctly', () => {
      const completed = store.completedSprints();
      expect(completed.length).toBe(1);
      expect(completed[0].status).toBe(SprintStatus.COMPLETED);
    });

    it('should compute hasActiveSprint correctly', () => {
      expect(store.hasActiveSprint()).toBe(true);
    });

    it('should compute activeSprint correctly', () => {
      const active = store.activeSprint();
      expect(active).not.toBeNull();
      expect(active?.id).toBe('s1');
    });

    it('should compute isEmpty correctly when sprints exist', () => {
      expect(store.isEmpty()).toBe(false);
    });
  });

  describe('loadSprints', () => {
    it('should load sprints successfully', () => {
      sprintServiceSpy.listByProject.mockReturnValue(of(mockSprints));

      store.loadSprints({ projectId: 'p1' });

      expect(store.loading()).toBe(false);
      expect(store.sprints()).toEqual(mockSprints);
      expect(store.currentProjectId()).toBe('p1');
    });

    it('should handle load error', () => {
      sprintServiceSpy.listByProject.mockReturnValue(throwError(() => new Error('Network error')));

      store.loadSprints({ projectId: 'p1' });

      expect(store.loading()).toBe(false);
      expect(store.error()).toBe('sprints.loadError');
    });
  });

  describe('createSprint', () => {
    it('should add new sprint to store on success', () => {
      const newSprint: Sprint = {
        id: 's4',
        project_id: 'p1',
        name: 'Sprint 3',
        goal: null,
        status: SprintStatus.PLANNED,
        start_date: null,
        end_date: null,
        order: 3,
        created_at: null,
        updated_at: null,
      };
      sprintServiceSpy.create.mockReturnValue(of(newSprint));

      store.createSprint({
        projectId: 'p1',
        payload: { name: 'Sprint 3' },
      });

      expect(store.creating()).toBe(false);
      expect(store.sprints()).toContain(newSprint);
    });

    it('should handle create error', () => {
      sprintServiceSpy.create.mockReturnValue(throwError(() => new Error('Create failed')));

      store.createSprint({
        projectId: 'p1',
        payload: { name: 'New Sprint' },
      });

      expect(store.creating()).toBe(false);
      expect(store.error()).toBe('sprints.createError');
    });
  });

  describe('updateSprint', () => {
    beforeEach(() => {
      sprintServiceSpy.listByProject.mockReturnValue(of(mockSprints));
      store.loadSprints({ projectId: 'p1' });
    });

    it('should update sprint in store on success', () => {
      const updatedSprint: Sprint = {
        ...mockSprints[0],
        name: 'Sprint 1 Updated',
        status: SprintStatus.COMPLETED,
      };
      sprintServiceSpy.update.mockReturnValue(of(updatedSprint));

      store.updateSprint({
        sprintId: 's1',
        payload: { name: 'Sprint 1 Updated', status: SprintStatus.COMPLETED },
      });

      const found = store.sprints().find((s) => s.id === 's1');
      expect(found?.name).toBe('Sprint 1 Updated');
      expect(found?.status).toBe(SprintStatus.COMPLETED);
    });

    it('should handle already active sprint error', () => {
      const error = { error: { code: 'SPRINT_ALREADY_ACTIVE' } };
      sprintServiceSpy.update.mockReturnValue(throwError(() => error));

      store.updateSprint({
        sprintId: 's2',
        payload: { status: SprintStatus.ACTIVE },
      });

      expect(store.error()).toBe('sprints.alreadyActive');
    });
  });

  describe('loadBurndown', () => {
    it('should load burndown data successfully', () => {
      sprintServiceSpy.getBurndown.mockReturnValue(of(mockBurndown));

      store.loadBurndown('s1');

      expect(store.burndownLoading()).toBe(false);
      expect(store.burndown()).toEqual(mockBurndown);
      expect(store.hasBurndown()).toBe(true);
      expect(store.burndownPoints()).toEqual(mockBurndown);
    });

    it('should handle burndown load error', () => {
      sprintServiceSpy.getBurndown.mockReturnValue(throwError(() => new Error('Load failed')));

      store.loadBurndown('s1');

      expect(store.burndownLoading()).toBe(false);
      expect(store.error()).toBe('sprints.burndownError');
    });
  });

  describe('loadVelocity', () => {
    it('should load velocity data successfully', () => {
      sprintServiceSpy.getVelocity.mockReturnValue(of(mockVelocity));

      store.loadVelocity('p1');

      expect(store.velocityLoading()).toBe(false);
      expect(store.velocity()).toEqual(mockVelocity);
      expect(store.hasVelocity()).toBe(true);
      expect(store.velocityPoints()).toEqual(mockVelocity);
    });

    it('should handle velocity load error', () => {
      sprintServiceSpy.getVelocity.mockReturnValue(throwError(() => new Error('Load failed')));

      store.loadVelocity('p1');

      expect(store.velocityLoading()).toBe(false);
      expect(store.error()).toBe('sprints.velocityError');
    });
  });
});
