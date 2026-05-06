import type { SideMenuSection, SideMenuVisibleFor } from './side-menu.config';
import { VisibleFor } from './side-menu.config';

/**
 * Vérifie si un rôle unique est satisfait.
 */
function matchesRole(role: VisibleFor, isAppAdmin: boolean): boolean {
  switch (role) {
    case VisibleFor.All:
      return true;
    case VisibleFor.AppAdmin:
      return isAppAdmin;
    default:
      return false;
  }
}

/**
 * Vérifie si au moins un rôle du tableau est satisfait.
 */
export function isVisibleFor(
  visibleFor: SideMenuVisibleFor | undefined,
  isAppAdmin: boolean,
): boolean {
  const roles = Array.isArray(visibleFor)
    ? visibleFor
    : [visibleFor ?? VisibleFor.All];
  return roles.some((role) => matchesRole(role, isAppAdmin));
}

/**
 * Filtre les sections et items selon le rôle.
 * Fonction pure, testable.
 */
export function filterSections(
  sections: SideMenuSection[],
  isAppAdmin: boolean,
): SideMenuSection[] {
  return sections
    .filter((section) => isVisibleFor(section.visibleFor, isAppAdmin))
    .map((section) => ({
      ...section,
      items: section.items.filter((item) =>
        isVisibleFor(item.visibleFor, isAppAdmin),
      ),
    }))
    .filter((section) => section.items.length > 0);
}
