import { Component, input } from '@angular/core';
import { NgClass } from '@angular/common';

type AppAvatarSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-avatar',
  standalone: true,
  imports: [NgClass],
  template: `
    <div [ngClass]="classes">
      <span class="text-[10px] font-semibold text-slate-100">
        {{ initials }}
      </span>
    </div>
  `,
})
export class AppAvatarComponent {
  name = input<string>('');
  size = input<AppAvatarSize>('md');

  get initials(): string {
    if (!this.name) {
      // fallback
      return '??';
    }
    const parts = this.name().trim().split(/\s+/);
    const first = parts[0]?.[0] ?? '';
    const last = parts.length > 1 ? parts[parts.length - 1][0] ?? '' : '';
    return (first + last).toUpperCase();
  }

  get classes(): string[] {
    const base = [
      'flex',
      'items-center',
      'justify-center',
      'rounded-full',
      'bg-slate-700',
      'border',
      'border-slate-900',
    ];

    const sizeMap: Record<AppAvatarSize, string[]> = {
      sm: ['h-6', 'w-6'],
      md: ['h-7', 'w-7'],
      lg: ['h-9', 'w-9'],
    };

    return [...base, ...(sizeMap[this.size()] ?? sizeMap.md)];
  }
}

