import { Pipe, PipeTransform, inject } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

@Pipe({
  name: 'dueDate',
  standalone: true,
})
export class DueDatePipe implements PipeTransform {
  private readonly transloco = inject(TranslocoService);

  transform(value: string | Date): string {
    const date = typeof value === 'string' ? new Date(value) : value;
    const now = new Date();
    const diffDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      const daysLate = Math.abs(diffDays);
      return this.transloco.translate('date.due.late', {
        count: daysLate,
        defaultValue: `${daysLate}j en retard`,
      });
    }

    if (diffDays === 0) {
      return this.transloco.translate('date.due.today', { defaultValue: 'Aujourd\'hui' });
    }

    if (diffDays === 1) {
      return this.transloco.translate('date.due.tomorrow', { defaultValue: 'Demain' });
    }

    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  }
}

