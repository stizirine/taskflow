import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi, type Mocked } from 'vitest';

import { ProjectStore } from './project.store';
import { ProjectService } from './project.service';
import { Project } from './project.models';

describe('ProjectStore', () => {
  let store: InstanceType<typeof ProjectStore>;
  let projectServiceSpy: Mocked<Pick<ProjectService, 'list' | 'create' | 'update'>>;

  const mockProjects: Project[] = [
    {
      id: 'p1',
      name: 'Project Alpha',
      key: 'PA',
      description: 'Alpha project',
      is_archived: false,
      org_id: 'o1',
      team_id: 't1',
    },
    {
      id: 'p2',
      name: 'Project Beta',
      key: 'PB',
      description: null,
      is_archived: false,
      org_id: 'o1',
      team_id: null,
    },
    {
      id: 'p3',
      name: 'Project Gamma',
      key: 'PG',
      description: 'Archived project',
      is_archived: true,
      org_id: 'o1',
      team_id: 't2',
    },
  ];

  beforeEach(() => {
    projectServiceSpy = {
      list: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        ProjectStore,
        { provide: ProjectService, useValue: projectServiceSpy },
      ],
    });

    store = TestBed.inject(ProjectStore);
  });

  describe('initial state', () => {
    it('should have empty projects', () => {
      expect(store.projects()).toEqual([]);
    });

    it('should be loading by default', () => {
      expect(store.loading()).toBe(true);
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
      projectServiceSpy.list.mockReturnValue(of(mockProjects));
      store.loadProjects();
    });

    it('should compute hasProjects correctly', () => {
      expect(store.hasProjects()).toBe(true);
    });

    it('should compute projectsCount correctly', () => {
      expect(store.projectsCount()).toBe(3);
    });

    it('should compute activeProjects correctly', () => {
      const active = store.activeProjects();
      expect(active.length).toBe(2);
      expect(active.every((p) => !p.is_archived)).toBe(true);
    });

    it('should compute archivedProjects correctly', () => {
      const archived = store.archivedProjects();
      expect(archived.length).toBe(1);
      expect(archived[0].is_archived).toBe(true);
    });

    it('should compute activeCount correctly', () => {
      expect(store.activeCount()).toBe(2);
    });

    it('should compute archivedCount correctly', () => {
      expect(store.archivedCount()).toBe(1);
    });

    it('should compute isEmpty correctly when projects exist', () => {
      expect(store.isEmpty()).toBe(false);
    });
  });

  describe('loadProjects', () => {
    it('should load projects successfully', () => {
      projectServiceSpy.list.mockReturnValue(of(mockProjects));

      store.loadProjects();

      expect(store.loading()).toBe(false);
      expect(store.projects()).toEqual(mockProjects);
      expect(store.error()).toBeNull();
    });

    it('should handle load error', () => {
      projectServiceSpy.list.mockReturnValue(throwError(() => new Error('Network error')));

      store.loadProjects();

      expect(store.loading()).toBe(false);
      expect(store.error()).toBe('projects.loadError');
    });
  });

  describe('createProject', () => {
    it('should add new project to store on success', () => {
      const newProject: Project = {
        id: 'p4',
        name: 'Project Delta',
        key: 'PD',
        description: null,
        is_archived: false,
        org_id: 'o1',
        team_id: null,
      };
      projectServiceSpy.create.mockReturnValue(of(newProject));

      store.createProject({
        name: 'Project Delta',
        key: 'pd',
      });

      expect(store.creating()).toBe(false);
      expect(store.projects()).toContain(newProject);
      expect(projectServiceSpy.create).toHaveBeenCalledWith({
        name: 'Project Delta',
        key: 'PD',
      });
    });

    it('should normalize key to uppercase', () => {
      const newProject: Project = {
        id: 'p4',
        name: 'Test',
        key: 'TEST',
        description: null,
        is_archived: false,
        org_id: null,
        team_id: null,
      };
      projectServiceSpy.create.mockReturnValue(of(newProject));

      store.createProject({
        name: 'Test',
        key: 'test',
      });

      expect(projectServiceSpy.create).toHaveBeenCalledWith({
        name: 'Test',
        key: 'TEST',
      });
    });

  });

  describe('updateProject', () => {
    beforeEach(() => {
      projectServiceSpy.list.mockReturnValue(of(mockProjects));
      store.loadProjects();
    });

    it('should update project in store on success', () => {
      const updatedProject: Project = {
        ...mockProjects[0],
        name: 'Project Alpha Updated',
      };
      projectServiceSpy.update.mockReturnValue(of(updatedProject));

      store.updateProject('p1', { name: 'Project Alpha Updated' });

      expect(store.updating()).toBe(false);
      const found = store.projects().find((p) => p.id === 'p1');
      expect(found?.name).toBe('Project Alpha Updated');
    });

    it('should handle update error', () => {
      projectServiceSpy.update.mockReturnValue(throwError(() => new Error('Update failed')));

      store.updateProject('p1', { name: 'Failed Update' });

      expect(store.updating()).toBe(false);
      expect(store.error()).toBe('projects.updateError');
    });
  });

  describe('archiveProject', () => {
    beforeEach(() => {
      projectServiceSpy.list.mockReturnValue(of(mockProjects));
      store.loadProjects();
    });

    it('should archive project by calling update with is_archived: true', () => {
      const archivedProject: Project = {
        ...mockProjects[0],
        is_archived: true,
      };
      projectServiceSpy.update.mockReturnValue(of(archivedProject));

      store.archiveProject('p1');

      expect(projectServiceSpy.update).toHaveBeenCalledWith('p1', { is_archived: true });
    });
  });

  describe('unarchiveProject', () => {
    beforeEach(() => {
      projectServiceSpy.list.mockReturnValue(of(mockProjects));
      store.loadProjects();
    });

    it('should unarchive project by calling update with is_archived: false', () => {
      const unarchivedProject: Project = {
        ...mockProjects[2],
        is_archived: false,
      };
      projectServiceSpy.update.mockReturnValue(of(unarchivedProject));

      store.unarchiveProject('p3');

      expect(projectServiceSpy.update).toHaveBeenCalledWith('p3', { is_archived: false });
    });
  });

});
