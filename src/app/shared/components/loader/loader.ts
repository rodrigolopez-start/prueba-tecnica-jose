import { Component } from '@angular/core';

@Component({
  selector: 'app-loader',
  template: `
    <div class="loader" role="status" aria-live="polite">
      <span class="loader__portal" aria-hidden="true"></span>
      <span class="loader__text">Cargando personajes...</span>
    </div>
  `,
  styles: `
    :host {
      display: block;
    }

    .loader {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
      padding: 3.5rem 1rem;
      color: var(--color-muted);
    }

    .loader__portal {
      width: 3.5rem;
      height: 3.5rem;
      border: 5px solid rgba(151, 206, 76, 0.18);
      border-top-color: var(--color-portal);
      border-radius: 50%;
      animation: spin 0.9s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .loader__portal {
        animation-duration: 2.5s;
      }
    }
  `,
})
export class Loader {}
