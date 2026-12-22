import { Injectable, computed, signal } from '@angular/core';
import { Character } from '../models/character.model';

const STORAGE_KEY = 'rm-favorites';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly favoritesState = signal<Character[]>(this.loadFromStorage());

  readonly favorites = this.favoritesState.asReadonly();
  readonly count = computed(() => this.favoritesState().length);

  isFavorite(id: number): boolean {
    return this.favoritesState().some((character) => character.id === id);
  }

  add(character: Character): void {
    if (this.isFavorite(character.id)) {
      return;
    }
    this.save([...this.favoritesState(), character]);
  }

  remove(id: number): void {
    this.save(this.favoritesState().filter((character) => character.id !== id));
  }

  toggle(character: Character): void {
    if (this.isFavorite(character.id)) {
      this.remove(character.id);
    } else {
      this.add(character);
    }
  }

  private save(favorites: Character[]): void {
    this.favoritesState.set(favorites);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // El storage puede estar lleno o bloqueado (modo privado); mantenemos funcionando el estado en memoria.
    }
  }

  private loadFromStorage(): Character[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];

      // Ignoramos entradas corruptas o editadas a mano para que la app siempre arranque con una lista válida.
      return Array.isArray(parsed)
        ? parsed.filter((item): item is Character => typeof item?.id === 'number')
        : [];
    } catch {
      return [];
    }
  }
}
