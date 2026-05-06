export const APP_ERROR_KEYS = {
  AUTH_LOGIN_FAILED: 'auth.errors.loginFailed',
  AUTH_REGISTER_FAILED: 'auth.errors.registerFailed',

  COMMENTS_LOAD: 'comments.loadError',
  COMMENTS_CREATE: 'comments.createError',

  DASHBOARD_STATS_LOAD: 'dashboard.errors.statsLoad',
  DASHBOARD_MY_TICKETS_LOAD: 'dashboard.errors.myTicketsLoad',
  DASHBOARD_RECENT_ACTIVITY_LOAD: 'dashboard.errors.recentActivityLoad',

  EPICS_LOAD: 'epics.loadError',
  EPICS_CREATE: 'epics.createError',
  EPICS_UPDATE: 'epics.updateError',

  MEMBERS_LOAD: 'members.loadError',

  ORGANIZATIONS_LOAD: 'organizations.loadError',

  PROJECTS_LOAD: 'projects.loadError',
  PROJECTS_UPDATE: 'projects.updateError',
  PROJECTS_ARCHIVED: 'projects.archivedError',

  SPRINTS_LOAD: 'sprints.loadError',
  SPRINTS_CREATE: 'sprints.createError',
  SPRINTS_UPDATE: 'sprints.updateError',
  SPRINTS_ALREADY_ACTIVE: 'sprints.alreadyActive',
  SPRINTS_BURNDOWN: 'sprints.burndownError',
  SPRINTS_VELOCITY: 'sprints.velocityError',
  SPRINTS_CFD: 'sprints.cfdError',

  TEAMS_LOAD: 'teams.loadError',
  TEAMS_CREATE: 'teams.createError',
  TEAMS_LOAD_MEMBERS: 'teams.loadMembersError',
  TEAMS_ADD_MEMBER: 'teams.addMemberError',
  TEAMS_REMOVE_MEMBER: 'teams.removeMemberError',
  TEAMS_INVITE: 'teams.inviteError',

  TICKETS_LOAD: 'tickets.loadError',
  TICKETS_CREATE: 'tickets.createError',
  TICKETS_CREATE_QUICK: 'tickets.createQuickError',
  TICKETS_UPDATE: 'tickets.updateError',
} as const;

export type AppErrorKey = (typeof APP_ERROR_KEYS)[keyof typeof APP_ERROR_KEYS];
