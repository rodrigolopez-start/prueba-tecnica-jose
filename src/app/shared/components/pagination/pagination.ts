import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  template: `
    @if (pages() > 1) {
      <nav class="pagination" aria-label="Paginación de personajes">
        <button type="button" [disabled]="page() <= 1" (click)="goTo(page() - 1)">
          ← Anterior
        </button>
        <span class="pagination__info">Página {{ page() }} de {{ pages() }}</span>
        <button type="button" [disabled]="page() >= pages()" (click)="goTo(page() + 1)">
          Siguiente →
        </button>
      </nav>
    }
  `,
  styles: `
    :host {
      display: block;
    }

    .pagination {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.9rem;
      margin-top: 2rem;
      color: var(--color-muted);
      font-size: 0.9rem;
    }

    button {
      padding: 0.5rem 0.95rem;
      border: 1px solid var(--color-border);
      border-radius: 999px;
      background: var(--color-surface);
      color: var(--color-text);
      font-weight: 600;
      cursor: pointer;
      transition:
        border-color 0.15s ease,
        color 0.15s ease;

      &:hover:not(:disabled) {
        border-color: var(--color-portal);
        color: var(--color-portal);
      }

      &:disabled {
        opacity: 0.35;
        cursor: not-allowed;
      }
    }

    .pagination__info {
      min-width: 8.5rem;
      text-align: center;
    }
  `,
})
export class Pagination {
  readonly page = input.required<number>();
  readonly pages = input.required<number>();
  readonly pageChange = output<number>();

  protected goTo(next: number): void {
    if (next < 1 || next > this.pages() || next === this.page()) {
      return;
    }
    this.pageChange.emit(next);
  }
}
