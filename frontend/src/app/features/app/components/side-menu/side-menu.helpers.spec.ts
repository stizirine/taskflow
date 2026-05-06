import { VisibleFor } from './side-menu.config';
import type { SideMenuSection } from './side-menu.config';
import { filterSections, isVisibleFor } from './side-menu.helpers';

describe('side-menu.helpers', () => {
  describe('isVisibleFor', () => {
    it('returns true when visibleFor is undefined (default All)', () => {
      expect(isVisibleFor(undefined, false)).toBe(true);
      expect(isVisibleFor(undefined, true)).toBe(true);
    });

    it('returns true for VisibleFor.All regardless of isAppAdmin', () => {
      expect(isVisibleFor(VisibleFor.All, false)).toBe(true);
      expect(isVisibleFor(VisibleFor.All, true)).toBe(true);
    });

    it('returns true for VisibleFor.AppAdmin only when isAppAdmin is true', () => {
      expect(isVisibleFor(VisibleFor.AppAdmin, true)).toBe(true);
      expect(isVisibleFor(VisibleFor.AppAdmin, false)).toBe(false);
    });

    it('returns true when array contains at least one matching role', () => {
      expect(isVisibleFor([VisibleFor.AppAdmin, VisibleFor.All], false)).toBe(true);
      expect(isVisibleFor([VisibleFor.All], false)).toBe(true);
      expect(isVisibleFor([VisibleFor.AppAdmin], true)).toBe(true);
    });

    it('returns false when array has no matching role', () => {
      expect(isVisibleFor([VisibleFor.AppAdmin], false)).toBe(false);
    });
  });

  describe('filterSections', () => {
    const sectionAll: SideMenuSection = {
      titleKey: 'main',
      items: [
        {
          id: 'dashboard',
          labelKey: 'dashboard',
          iconLabel: 'DB',
          route: '/app',
          visibleFor: VisibleFor.All,
        },
      ],
    };

    const sectionAdmin: SideMenuSection = {
      titleKey: 'admin',
      visibleFor: VisibleFor.AppAdmin,
      items: [
        {
          id: 'admin-users',
          labelKey: 'users',
          iconLabel: 'USR',
          route: '/app/admin/users',
          visibleFor: VisibleFor.AppAdmin,
        },
      ],
    };

    it('returns all sections when isAppAdmin is true', () => {
      const sections = [sectionAll, sectionAdmin];
      const result = filterSections(sections, true);
      expect(result.length).toBe(2);
      expect(result[0].titleKey).toBe('main');
      expect(result[1].titleKey).toBe('admin');
      expect(result[0].items.length).toBe(1);
      expect(result[1].items.length).toBe(1);
    });

    it('filters out AppAdmin section when isAppAdmin is false', () => {
      const sections = [sectionAll, sectionAdmin];
      const result = filterSections(sections, false);
      expect(result.length).toBe(1);
      expect(result[0].titleKey).toBe('main');
    });

    it('filters out items with visibleFor AppAdmin within a section', () => {
      const mixedSection: SideMenuSection = {
        titleKey: 'mixed',
        items: [
          {
            id: 'dashboard',
            labelKey: 'a',
            iconLabel: 'A',
            visibleFor: VisibleFor.All,
          },
          {
            id: 'admin-users',
            labelKey: 'b',
            iconLabel: 'B',
            visibleFor: VisibleFor.AppAdmin,
          },
        ],
      };
      const resultAll = filterSections([mixedSection], true);
      expect(resultAll[0].items.length).toBe(2);
      const resultNonAdmin = filterSections([mixedSection], false);
      expect(resultNonAdmin[0].items.length).toBe(1);
      expect(resultNonAdmin[0].items[0].id).toBe('dashboard');
    });

    it('removes sections that end up with no items', () => {
      const onlyAdminItems: SideMenuSection = {
        titleKey: 'adminOnly',
        items: [
          {
            id: 'admin-users',
            labelKey: 'x',
            iconLabel: 'X',
            visibleFor: VisibleFor.AppAdmin,
          },
        ],
      };
      const result = filterSections([onlyAdminItems], false);
      expect(result.length).toBe(0);
    });
  });
});
