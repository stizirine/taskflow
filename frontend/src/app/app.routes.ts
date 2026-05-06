import { Routes } from '@angular/router';
import { authGuard } from '@core/auth/auth.guard';
import { appAdminGuard } from '@core/auth/guards/app-admin.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/landing/landing.component').then((m) => m.LandingComponent)
  },
  {
    path: 'login',
    redirectTo: 'account/login',
    pathMatch: 'full'
  },
  {
    path: 'account/login',
    loadComponent: () =>
      import('./features/auth/pages/login/login.component').then(
        (m) => m.LoginComponent
      )
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/pages/register/register.component').then(
        (m) => m.RegisterComponent
      )
  },
  {
    path: 'accept-invitation/:token',
    loadComponent: () =>
      import('./features/auth/pages/accept-invitation/accept-invitation.component').then(
        (m) => m.AcceptInvitationComponent
      )
  },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/app/layouts/app-layout/app-layout.component').then(
        (m) => m.AppLayoutComponent
      ),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/app/pages/dashboard/dashboard.component').then(
            (m) => m.DashboardComponent
          )
      },
      {
        path: 'organizations',
        loadComponent: () =>
          import('./features/app/pages/organizations/organizations.component').then(
            (m) => m.OrganizationsPageComponent
          )
      },
      {
        path: 'projects',
        loadComponent: () =>
          import('./features/app/pages/projects/projects.component').then(
            (m) => m.ProjectsPageComponent
          )
      },
      {
        path: 'projects/:projectId',
        loadComponent: () =>
          import('./features/app/pages/project-dashboard/project-dashboard.component').then(
            (m) => m.ProjectDashboardComponent
          )
      },
      {
        path: 'projects/:projectId/tickets/new',
        loadComponent: () =>
          import('./features/app/pages/ticket-create/ticket-create-jira-page.component').then(
            (m) => m.TicketCreateJiraPageComponent
          )
      },
      {
        path: 'projects/:projectId/sprints/:sprintId',
        loadComponent: () =>
          import('./features/app/pages/sprint-board-page/sprint-board-page.component').then(
            (m) => m.SprintBoardPageComponent
          )
      },
      {
        path: 'team',
        loadComponent: () =>
          import('./features/app/pages/team/team.component').then(
            (m) => m.TeamPageComponent
          )
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/app/pages/settings/settings.component').then(
            (m) => m.SettingsPageComponent
          )
      },
      {
        path: 'org/:slug',
        loadComponent: () =>
          import('./features/app/pages/org-detail/org-detail.component').then(
            (m) => m.OrgDetailComponent
          )
      },
      {
        path: 'admin',
        canActivate: [appAdminGuard],
        children: [
          {
            path: 'organizations',
            loadComponent: () =>
              import('./features/app/pages/organizations/organizations.component').then(
                (m) => m.OrganizationsPageComponent
              )
          },
          {
            path: 'users',
            data: { titleKey: 'appNav.items.adminUsers' },
            loadComponent: () =>
              import('./features/app/pages/admin/admin-placeholder.component').then(
                (m) => m.AdminPlaceholderComponent
              )
          },
          {
            path: 'billing',
            data: { titleKey: 'appNav.items.adminBilling' },
            loadComponent: () =>
              import('./features/app/pages/admin/admin-placeholder.component').then(
                (m) => m.AdminPlaceholderComponent
              )
          }
        ]
      }
    ]
  }
];
