import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@ngneat/transloco';

import { ProjectStore } from '@core/projects/project.store';
import { TeamStore } from '@core/teams/team.store';
import { ModalComponent } from '@shared/ui/modal/modal.component';
import { ListItemSkeletonComponent } from '@shared/ui/skeleton/list-item-skeleton.component';

@Component({
  selector: 'app-projects-page',
  standalone: true,
  imports: [TranslocoPipe, ReactiveFormsModule, ModalComponent, ListItemSkeletonComponent],
  template: `
    <div class="flex-1">
      <h1 class="text-3xl font-bold tracking-tight mb-2">
        {{ 'appNav.items.projects' | transloco }}
      </h1>
      <p class="text-slate-400 mb-8 text-sm">
        {{ 'projects.helper' | transloco }}
      </p>

      <div class="mb-6">
        <button
          type="button"
          class="inline-flex items-center rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-300 transition-colors"
          (click)="openCreateProject()"
        >
          {{ 'projects.create' | transloco }}
        </button>
      </div>

      <div class="space-y-4">
        @if (store.loading()) {
          <app-list-item-skeleton [items]="3"></app-list-item-skeleton>
        } @else if (store.isEmpty()) {
          <div class="rounded-xl border border-slate-700/80 bg-slate-900/50 px-6 py-8 text-center">
            <p class="text-slate-400 text-sm">
              {{ 'projects.empty' | transloco }}
            </p>
          </div>
        } @else {
          <ul class="space-y-3">
            @for (project of store.projects(); track project.id) {
              <li
                class="rounded-xl border border-slate-700/80 bg-slate-900/50 px-4 py-4 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-800/70 transition-colors"
                (click)="goToProject(project.id)"
              >
                <div>
                  <p class="text-sm font-medium text-slate-100">
                    {{ project.name }} <span class="text-xs text-slate-400">({{ project.key }})</span>
                  </p>
                  @if (project.description) {
                    <p class="text-xs text-slate-400 mt-1">
                      {{ project.description }}
                    </p>
                  }
                </div>
                @if (project.is_archived) {
                  <span class="inline-flex items-center rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">
                    {{ 'projects.archived' | transloco }}
                  </span>
                }
              </li>
            }
          </ul>
        }
      </div>
    </div>

    @if (showCreateProject()) {
      <app-modal
        [title]="'projects.createTitle' | transloco"
        (closed)="closeCreateProject()"
      >
        <form
          [formGroup]="createProjectForm"
          (ngSubmit)="onSubmitCreateProject()"
          class="space-y-6"
        >
          <section class="space-y-3">
            <h2 class="text-sm font-semibold text-slate-100">
              {{ 'projects.createTitle' | transloco }}
            </h2>
            <p class="text-xs text-slate-400">
              {{ 'projects.createHelper' | transloco }}
            </p>
          </section>

          <section class="space-y-3">
            <h3 class="text-xs font-semibold text-amber-300 uppercase tracking-wide">
              {{ 'projects.create.chooseTemplate' | transloco }}
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
              <button
                type="button"
                class="relative rounded-2xl border px-4 py-3 text-left text-xs transition-colors"
                [class.border-amber-400]="selectedTemplate() === 'kanban'"
                [class.border-slate-700]="selectedTemplate() !== 'kanban'"
                [class.bg-amber-400/10]="selectedTemplate() === 'kanban'"
                [class.bg-slate-900/60]="selectedTemplate() !== 'kanban'"
                (click)="selectedTemplate.set('kanban')"
              >
                <p class="text-[11px] font-semibold text-slate-100 mb-1">
                  {{ 'projects.create.templates.kanban.title' | transloco }}
                </p>
                <p class="text-[11px] text-slate-400">
                  {{ 'projects.create.templates.kanban.desc' | transloco }}
                </p>
              </button>

              <button
                type="button"
                class="relative rounded-2xl border px-4 py-3 text-left text-xs transition-colors"
                [class.border-amber-400]="selectedTemplate() === 'scrum'"
                [class.border-slate-700]="selectedTemplate() !== 'scrum'"
                [class.bg-amber-400/10]="selectedTemplate() === 'scrum'"
                [class.bg-slate-900/60]="selectedTemplate() !== 'scrum'"
                (click)="selectedTemplate.set('scrum')"
              >
                <p class="text-[11px] font-semibold text-slate-100 mb-1">
                  {{ 'projects.create.templates.scrum.title' | transloco }}
                </p>
                <p class="text-[11px] text-slate-400">
                  {{ 'projects.create.templates.scrum.desc' | transloco }}
                </p>
              </button>

              <button
                type="button"
                class="relative rounded-2xl border px-4 py-3 text-left text-xs transition-colors"
                [class.border-amber-400]="selectedTemplate() === 'bugs'"
                [class.border-slate-700]="selectedTemplate() !== 'bugs'"
                [class.bg-amber-400/10]="selectedTemplate() === 'bugs'"
                [class.bg-slate-900/60]="selectedTemplate() !== 'bugs'"
                (click)="selectedTemplate.set('bugs')"
              >
                <p class="text-[11px] font-semibold text-slate-100 mb-1">
                  {{ 'projects.create.templates.bugs.title' | transloco }}
                </p>
                <p class="text-[11px] text-slate-400">
                  {{ 'projects.create.templates.bugs.desc' | transloco }}
                </p>
              </button>
            </div>
          </section>

          <section class="space-y-3">
            <h3 class="text-xs font-semibold text-amber-300 uppercase tracking-wide">
              Détails du projet
            </h3>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label for="create-project-name" class="block text-xs font-medium text-slate-200">
                  {{ 'projects.name' | transloco }}
                </label>
                <input
                  id="create-project-name"
                  type="text"
                  formControlName="name"
                  class="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
                  placeholder="ex: Développement Web V3"
                />
              </div>

              <div class="space-y-1.5">
                <label for="create-project-key" class="block text-xs font-medium text-slate-200">
                  {{ 'projects.key' | transloco }}
                </label>
                <input
                  id="create-project-key"
                  type="text"
                  formControlName="key"
                  class="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
                  placeholder="EX: DEV"
                />
              </div>
            </div>

            <div class="space-y-1.5">
              <label for="create-project-desc" class="block text-xs font-medium text-slate-200">
                {{ 'projects.description' | transloco }}
              </label>
              <textarea
                id="create-project-desc"
                formControlName="description"
                rows="2"
                class="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
              ></textarea>
            </div>

            <div class="space-y-1.5">
              <label for="create-project-team" class="block text-xs font-medium text-slate-200">
                {{ 'projects.team' | transloco : { default: 'Équipe' } }}
              </label>
              <select
                id="create-project-team"
                formControlName="team_id"
                class="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-slate-50 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50"
              >
                <option value="">{{ 'projects.noTeam' | transloco : { default: 'Aucune équipe' } }}</option>
                @for (team of teamStore.teams(); track team.id) {
                  <option [value]="team.id">{{ team.name }}</option>
                }
              </select>
            </div>
          </section>

          <div class="flex justify-end gap-3 pt-2">
            <button
              type="button"
              class="rounded-xl border border-slate-600 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-900 transition-colors"
              (click)="closeCreateProject()"
            >
              {{ 'common.cancel' | transloco }}
            </button>
            <button
              type="submit"
              class="rounded-xl bg-amber-500 px-6 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              [disabled]="createProjectForm.invalid || store.creating()"
            >
              <span class="inline-flex items-center justify-center gap-2">
                @if (store.creating()) {
                  <span class="inline-block h-3 w-3 rounded-full border-2 border-slate-900 border-t-transparent animate-spin"></span>
                }
                <span>
                  {{ 'projects.createSubmit' | transloco }}
                </span>
              </span>
            </button>
          </div>
        </form>
      </app-modal>
    }
  `,
})
export class ProjectsPageComponent implements OnInit {
  protected readonly store = inject(ProjectStore);
  protected readonly teamStore = inject(TeamStore);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  protected createProjectForm!: FormGroup;
  protected readonly selectedTemplate = signal<'kanban' | 'scrum' | 'bugs'>('kanban');
  protected readonly showCreateProject = signal(false);

  ngOnInit(): void {
    this.createProjectForm = this.fb.group({
      name: ['', [Validators.required]],
      key: ['', [Validators.required]],
      description: [''],
      team_id: [''],
    });
    this.store.loadProjects();
    this.teamStore.loadTeams();
  }

  protected openCreateProject(): void {
    this.showCreateProject.set(true);
    this.createProjectForm.reset({
      name: '',
      key: '',
      description: '',
      team_id: '',
    });
  }

  protected closeCreateProject(): void {
    this.showCreateProject.set(false);
  }

  protected onSubmitCreateProject(): void {
    if (this.createProjectForm.invalid) {
      return;
    }
    const { name, key, description, team_id } = this.createProjectForm.value;
    this.store.createProject({
      name: (name as string).trim(),
      key: (key as string).trim(),
      description: (description as string)?.trim() || undefined,
      team_id: team_id || undefined,
    });
    this.showCreateProject.set(false);
  }

  protected goToProject(projectId: string): void {
    this.router.navigate(['/app/projects', projectId]);
  }
}

