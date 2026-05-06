/**
 * Données et types partagés pour la landing page.
 */

export interface LandingFeature {
  titleKey: string;
  descKey: string;
  icon: string;
}

export interface LandingBoardColumn {
  titleKey: string;
  taskKeys: string[];
}

export interface LandingBoardTask {
  titleKey: string;
  metaKey: string;
  icon: 'priority-high' | 'priority-medium' | 'priority-low' | 'status-done';
  done?: boolean;
}

/** Colonnes du board Kanban (ordre affiché) */
export const landingBoardColumns: LandingBoardColumn[] = [
  { titleKey: 'landing.board.column.todo', taskKeys: ['tfp12', 'tfp15'] },
  { titleKey: 'landing.board.column.inProgress', taskKeys: ['tfp8'] },
  { titleKey: 'landing.board.column.review', taskKeys: ['tfp5'] },
  { titleKey: 'landing.board.column.done', taskKeys: ['tfp1', 'tfp2'] },
];

/** Tasks du board par clé (landing.board.task.{key}) */
export const landingBoardTasks: Record<string, LandingBoardTask> = {
  tfp12: {
    titleKey: 'landing.board.task.tfp12.title',
    metaKey: 'landing.board.task.tfp12.meta',
    icon: 'priority-high',
  },
  tfp15: {
    titleKey: 'landing.board.task.tfp15.title',
    metaKey: 'landing.board.task.tfp15.meta',
    icon: 'priority-medium',
  },
  tfp8: {
    titleKey: 'landing.board.task.tfp8.title',
    metaKey: 'landing.board.task.tfp8.meta',
    icon: 'priority-medium',
  },
  tfp5: {
    titleKey: 'landing.board.task.tfp5.title',
    metaKey: 'landing.board.task.tfp5.meta',
    icon: 'priority-low',
  },
  tfp1: {
    titleKey: 'landing.board.task.tfp1.title',
    metaKey: 'landing.board.task.tfp1.meta',
    icon: 'status-done',
    done: true,
  },
  tfp2: {
    titleKey: 'landing.board.task.tfp2.title',
    metaKey: 'landing.board.task.tfp2.meta',
    icon: 'status-done',
    done: true,
  },
};

/** Fonctionnalités mises en avant (section #features) */
export const landingFeatures: LandingFeature[] = [
  {
    titleKey: 'landing.features.f1.title',
    descKey: 'landing.features.f1.desc',
    icon: '📋',
  },
  {
    titleKey: 'landing.features.f2.title',
    descKey: 'landing.features.f2.desc',
    icon: '👥',
  },
  {
    titleKey: 'landing.features.f3.title',
    descKey: 'landing.features.f3.desc',
    icon: '⚡',
  },
  {
    titleKey: 'landing.features.f4.title',
    descKey: 'landing.features.f4.desc',
    icon: '🔒',
  },
];
