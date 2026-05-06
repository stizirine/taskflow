import { Component, input } from '@angular/core';

@Component({
  selector: 'app-table-row-skeleton',
  standalone: true,
  template: `
    <tbody>
      @for (_ of [].constructor(rows()); track $index) {
        <tr class="border-b border-slate-800/70 last:border-0">
          @for (__ of [].constructor(columns()); track $index) {
            <td class="py-2.5 px-3">
              <div class="h-3 w-full rounded bg-slate-800/70 animate-pulse"></div>
            </td>
          }
        </tr>
      }
    </tbody>
  `,
})
export class TableRowSkeletonComponent {
  rows = input<number>(3);
  columns = input<number>(3);
}

