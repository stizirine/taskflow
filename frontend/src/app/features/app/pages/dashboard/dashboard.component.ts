import { Component, DestroyRef, computed, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@ngneat/transloco';

import { AuthStore } from '@core/auth/auth.store';
import { DashboardStore } from '@core/dashboard/dashboard.store';
import { OrganizationService } from '@core/organizations/organization.service';
import type { Organization } from '@core/organizations/organization.models';
import { ProjectStore } from '@core/projects/project.store';
import { DashboardStatsComponent } from './dashboard-stats.component';
import { DashboardMyTasksComponent } from './dashboard-my-tasks.component';
import { DashboardStatusBreakdownComponent } from './dashboard-status-breakdown.component';
import { DashboardRecentActivityComponent } from './dashboard-recent-activity.component';
import { DashboardOrganizationsComponent } from './dashboard-organizations.component';
import { DashboardOrgCreateModalComponent, OrgCreatePayload } from './dashboard-org-create-modal.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    TranslocoPipe,
    ReactiveFormsModule,
    DashboardStatsComponent,
    DashboardMyTasksComponent,
    DashboardStatusBreakdownComponent,
    DashboardRecentActivityComponent,
    DashboardOrganizationsComponent,
    DashboardOrgCreateModalComponent,
  ],
  template: `
    <div class="flex-1">
      <h1 class="text-3xl font-bold tracking-tight mb-2">
        {{ 'dashboard.title' | transloco }}
      </h1>
      @if (userFirstName(); as firstName) {
        <p class="text-slate-400 mb-8 text-sm">
          {{ 'dashboard.welcome' | transloco: { name: firstName } }}
        </p>
      }

      <app-dashboard-stats
        [myTasksCount]="dashboardStore.myTicketsCount()"
        [inProgressCount]="dashboardStore.inProgressCount()"
        [activeSprintsCount]="dashboardStore.activeSprintsCount()"
        [overdueCount]="dashboardStore.overdueTicketsCount()"
      ></app-dashboard-stats>

      <app-dashboard-my-tasks
        [loading]="dashboardStore.myTicketsLoading()"
        [hasMyTickets]="dashboardStore.hasMyTickets()"
        [tickets]="dashboardStore.myTickets()"
      ></app-dashboard-my-tasks>

      <app-dashboard-status-breakdown
        [todoCount]="dashboardStore.todoCount()"
        [inProgressCount]="dashboardStore.inProgressCount()"
        [doneCount]="dashboardStore.doneCount()"
        [totalCount]="dashboardStore.totalTickets()"
      ></app-dashboard-status-breakdown>

      <app-dashboard-recent-activity
        [loading]="dashboardStore.activityLoading()"
        [hasRecentActivity]="dashboardStore.hasRecentActivity()"
        [activities]="dashboardStore.recentActivity()"
      ></app-dashboard-recent-activity>

      <app-dashboard-organizations
        [organizations]="organizations()"
        [loading]="orgsLoading()"
        [canCreateOrganization]="canCreateOrganization()"
        (createClicked)="openCreateModal()"
      ></app-dashboard-organizations>
    </div>

    <app-dashboard-org-create-modal
      [visible]="showCreateModal()"
      [loading]="createLoading()"
      (cancelled)="closeCreateModal()"
      (submitted)="onSubmitCreate($event)"
    ></app-dashboard-org-create-modal>
  `,
})
export class DashboardComponent implements OnInit {
  private readonly authStore = inject(AuthStore);
  private readonly orgService = inject(OrganizationService);
  private readonly router = inject(Router);
  private readonly projectStore = inject(ProjectStore);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly dashboardStore = inject(DashboardStore);

  protected readonly organizations = signal<Organization[]>([]);
  protected readonly orgsLoading = signal(true);
  protected readonly showCreateModal = signal(false);
  protected readonly createLoading = signal(false);

  readonly userName = computed(() => {
    const user = this.authStore.user();
    if (!user) return null;
    return `${user.first_name} ${user.last_name}`;
  });

  readonly userFirstName = computed(() => this.authStore.user()?.first_name ?? null);

  readonly canCreateOrganization = computed(() => this.authStore.user()?.is_app_admin === true);

  readonly projectCount = computed(() => this.projectStore.projectsCount());

  ngOnInit(): void {
    this.loadOrgs();
    this.projectStore.loadProjects();
    this.dashboardStore.loadStats();
    this.dashboardStore.loadMyTickets({ limit: 5 });
    this.dashboardStore.loadRecentActivity({ limit: 8 });
  }

  protected loadOrgs(): void {
    this.orgsLoading.set(true);
    const subscription = this.orgService.list().subscribe({
      next: (orgs) => {
        this.organizations.set(orgs);
        this.orgsLoading.set(false);
      },
      error: () => this.orgsLoading.set(false),
    });

    this.destroyRef.onDestroy(() => subscription.unsubscribe());
  }

  protected openCreateModal(): void {
    this.showCreateModal.set(true);
  }

  protected closeCreateModal(): void {
    this.showCreateModal.set(false);
  }

  protected onSubmitCreate(payload: OrgCreatePayload): void {
    if (this.createLoading()) return;
    this.createLoading.set(true);
    this.orgService
      .create({
        name: payload.name,
        slug: payload.slug,
        description: payload.description,
      })
      .subscribe({
        next: (org) => {
          this.organizations.update((list) => [...list, org]);
          this.closeCreateModal();
          this.createLoading.set(false);
        },
        error: () => this.createLoading.set(false),
      });
  }
}
