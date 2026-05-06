import { Pipe, PipeTransform, inject } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

@Pipe({
  name: 'relativeTime',
  standalone: true,
})
export class RelativeTimePipe implements PipeTransform {
  private readonly transloco = inject(TranslocoService);

  transform(value: string | Date): string {
    const date = typeof value === 'string' ? new Date(value) : value;
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) {
      return this.transloco.translate('date.relative.now', { defaultValue: 'À l\'instant' });
    }
    if (diffMins < 60) {
      return this.transloco.translate('date.relative.minutes', { count: diffMins, defaultValue: `Il y a ${diffMins} min` });
    }
    if (diffHours < 24) {
      return this.transloco.translate('date.relative.hours', { count: diffHours, defaultValue: `Il y a ${diffHours}h` });
    }
    if (diffDays === 1) {
      return this.transloco.translate('date.relative.yesterday', { defaultValue: 'Hier' });
    }
    if (diffDays < 7) {
      return this.transloco.translate('date.relative.days', { count: diffDays, defaultValue: `Il y a ${diffDays}j` });
    }

    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  }
}

