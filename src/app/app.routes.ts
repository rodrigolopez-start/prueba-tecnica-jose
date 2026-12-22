import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'characters' },
  {
    path: 'characters',
    // El lazy loading por pantalla mantiene chico el bundle inicial; cada feature se descarga al navegar.
    loadComponent: () => import('./features/characters/characters').then((m) => m.Characters),
  },
  {
    path: 'character/:id',
    loadComponent: () =>
      import('./features/character-detail/character-detail').then((m) => m.CharacterDetail),
  },
  {
    path: 'favorites',
    loadComponent: () => import('./features/favorites/favorites').then((m) => m.Favorites),
  },
  { path: '**', redirectTo: 'characters' },
];
