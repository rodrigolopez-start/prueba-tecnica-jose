import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, debounceTime, distinctUntilChanged, of, switchMap } from 'rxjs';
import {
  ApiInfo,
  Character,
  CharacterQuery,
  CharacterStatusFilter,
} from '../../core/models/character.model';
import { CharacterService } from '../../core/services/character.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { CharacterCard } from '../../shared/components/character-card/character-card';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { Loader } from '../../shared/components/loader/loader';
import { Pagination } from '../../shared/components/pagination/pagination';

@Component({
  selector: 'app-characters',
  imports: [CharacterCard, EmptyState, Loader, Pagination],
  templateUrl: './characters.html',
  styleUrl: './characters.scss',
})
export class Characters implements OnInit {
  private readonly characterService = inject(CharacterService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly favorites = inject(FavoritesService);

  protected readonly characters = signal<Character[]>([]);
  protected readonly info = signal<ApiInfo | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly currentPage = signal(1);

  protected readonly statusOptions: { value: '' | CharacterStatusFilter; label: string }[] = [
    { value: '', label: 'Todos los estados' },
    { value: 'alive', label: 'Alive' },
    { value: 'dead', label: 'Dead' },
    { value: 'unknown', label: 'Unknown' },
  ];

  private currentQuery: CharacterQuery = { page: 1 };
  private readonly searchTerms$ = new Subject<string>();
  private readonly query$ = new Subject<CharacterQuery>();

  ngOnInit(): void {
    // Espera a que el usuario deje de escribir: un nombre de cinco letras dispara una request, no cinco.
    this.searchTerms$
      .pipe(debounceTime(400), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((name) => {
        this.currentQuery = { ...this.currentQuery, page: 1, name };
        this.currentPage.set(1);
        this.query$.next(this.currentQuery);
      });

    // switchMap cancela cualquier request en vuelo cuando llega una nueva búsqueda, filtro o página,
    // así una respuesta vieja nunca puede pisar a la más reciente.
    this.query$
      .pipe(
        switchMap((query) => {
          this.loading.set(true);
          this.error.set(null);
          return this.characterService.getCharacters(query).pipe(
            catchError(() => {
              this.error.set(
                'No pudimos cargar los personajes. Revisá tu conexión e intentá de nuevo.',
              );
              return of(null);
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response) => {
        this.loading.set(false);
        if (!response) {
          this.characters.set([]);
          this.info.set(null);
          return;
        }
        this.characters.set(response.results);
        this.info.set(response.info);
      });

    this.query$.next(this.currentQuery);
  }

  protected onSearch(event: Event): void {
    this.searchTerms$.next((event.target as HTMLInputElement).value);
  }

  protected onStatusChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as '' | CharacterStatusFilter;
    this.currentQuery = { ...this.currentQuery, page: 1, status: value || undefined };
    this.currentPage.set(1);
    this.query$.next(this.currentQuery);
  }

  protected goToPage(page: number): void {
    this.currentQuery = { ...this.currentQuery, page };
    this.currentPage.set(page);
    this.query$.next(this.currentQuery);
  }

  protected retry(): void {
    this.query$.next(this.currentQuery);
  }
}
