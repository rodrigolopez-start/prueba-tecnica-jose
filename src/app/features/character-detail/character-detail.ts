import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';
import { Character } from '../../core/models/character.model';
import { CharacterService } from '../../core/services/character.service';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { Loader } from '../../shared/components/loader/loader';

interface DetailError {
  title: string;
  message: string;
}

@Component({
  selector: 'app-character-detail',
  imports: [RouterLink, EmptyState, Loader],
  templateUrl: './character-detail.html',
  styleUrl: './character-detail.scss',
})
export class CharacterDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly characterService = inject(CharacterService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly character = signal<Character | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<DetailError | null>(null);

  ngOnInit(): void {
    // switchMap reacciona a cambios del id sin recrear el componente (por ejemplo, al editar la URL).
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const id = Number(params.get('id'));
          this.loading.set(true);
          this.error.set(null);
          this.character.set(null);

          // Rechazamos ids inválidos de entrada en lugar de disparar una request que solo puede dar 404.
          if (!Number.isInteger(id) || id <= 0) {
            this.error.set({
              title: 'Personaje no encontrado',
              message: 'No existe un personaje con ese id en la API.',
            });
            this.loading.set(false);
            return of(null);
          }

          return this.characterService.getCharacterById(id).pipe(
            catchError((error: HttpErrorResponse) => {
              this.error.set(
                error.status === 404
                  ? {
                      title: 'Personaje no encontrado',
                      message: 'No existe un personaje con ese id en la API.',
                    }
                  : {
                      title: 'Algo salió mal',
                      message: 'No pudimos cargar el personaje. Intentá nuevamente.',
                    },
              );
              return of(null);
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((character) => {
        this.loading.set(false);
        if (character) {
          this.character.set(character);
        }
      });
  }
}
