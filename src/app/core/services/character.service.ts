import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of, throwError } from 'rxjs';
import { ApiResponse, Character, CharacterQuery } from '../models/character.model';

const API_URL = 'https://rickandmortyapi.com/api';

@Injectable({ providedIn: 'root' })
export class CharacterService {
  private readonly http = inject(HttpClient);

  /**
   * Obtiene una página de personajes con filtros opcionales de página, nombre y estado.
   *
   * La API de Rick and Morty responde 404 cuando una búsqueda o filtro no encuentra nada,
   * así que esa respuesta se normaliza a una página vacía. La UI puede mostrar su estado
   * vacío en lugar de tratar un caso válido de "sin resultados" como un error de red.
   */
  getCharacters(query: CharacterQuery = {}): Observable<ApiResponse<Character>> {
    let params = new HttpParams();

    if (query.page) {
      params = params.set('page', query.page);
    }
    if (query.name?.trim()) {
      params = params.set('name', query.name.trim());
    }
    if (query.status) {
      params = params.set('status', query.status);
    }

    return this.http.get<ApiResponse<Character>>(`${API_URL}/character`, { params }).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 404) {
          return of(this.emptyResponse());
        }
        return throwError(() => error);
      }),
    );
  }

  /**
   * Obtiene un personaje por id. Un 404 aquí significa que el id solicitado no existe,
   * por lo que se deja propagar para que la vista de detalle muestre su estado de no encontrado.
   */
  getCharacterById(id: number): Observable<Character> {
    return this.http.get<Character>(`${API_URL}/character/${id}`);
  }

  private emptyResponse(): ApiResponse<Character> {
    return {
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    };
  }
}
