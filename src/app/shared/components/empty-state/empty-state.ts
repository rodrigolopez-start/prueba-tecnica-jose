import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  template: `
    <div class="empty">
      <span class="empty__icon" aria-hidden="true">{{ icon() }}</span>
      <h2 class="empty__title">{{ title() }}</h2>
      @if (message()) {
        <p class="empty__message">{{ message() }}</p>
      }
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      display: block;
    }

    .empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.6rem;
      padding: 3.5rem 1.5rem;
      text-align: center;
      background: var(--color-surface);
      border: 1px dashed var(--color-border);
      border-radius: var(--radius-lg);
    }

    .empty__icon {
      font-size: 2.5rem;
      line-height: 1;
    }

    .empty__title {
      margin: 0;
      font-family: var(--font-display);
      font-size: 1.35rem;
    }

    .empty__message {
      margin: 0;
      max-width: 36ch;
      color: var(--color-muted);
    }
  `,
})
export class EmptyState {
  readonly icon = input('🛸');
  readonly title = input.required<string>();
  readonly message = input('');
}
