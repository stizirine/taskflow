import { Component, computed, input } from '@angular/core';

type IconName =
  | 'priority-critical'
  | 'priority-high'
  | 'priority-medium'
  | 'priority-low'
  | 'status-done';

@Component({
  selector: 'app-icon',
  standalone: true,
  template: `
    <span
      [class]="cssClass()"
      aria-hidden="true"
    >
      {{ glyph() }}
    </span>
  `
})
export class IconComponent {
  name = input.required<IconName>();
  cssClass = input('');

  glyph = computed(() => {
    switch (this.name()) {
      case 'priority-critical':
        return '🔴';
      case 'priority-high':
        return '🟠';
      case 'priority-medium':
        return '🟡';
      case 'priority-low':
        return '🟢';
      case 'status-done':
        return '✅';
      default:
        return '';
    }
  });
}

