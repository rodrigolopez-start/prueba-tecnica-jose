import { Character } from '../models/character.model';
import { FavoritesService } from './favorites.service';

const STORAGE_KEY = 'rm-favorites';

const rick: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth (C-137)', url: '' },
  location: { name: 'Citadel of Ricks', url: '' },
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  episode: ['https://rickandmortyapi.com/api/episode/1'],
  url: 'https://rickandmortyapi.com/api/character/1',
  created: '2017-11-04T18:48:46.250Z',
};

const morty: Character = {
  ...rick,
  id: 2,
  name: 'Morty Smith',
};

describe('FavoritesService', () => {
  beforeEach(() => localStorage.clear());

  it('arranca con la lista vacía', () => {
    const service = new FavoritesService();

    expect(service.favorites()).toEqual([]);
    expect(service.count()).toBe(0);
  });

  it('agrega un personaje y lo persiste en localStorage', () => {
    const service = new FavoritesService();
    service.add(rick);

    expect(service.favorites()).toEqual([rick]);
    expect(service.count()).toBe(1);
    expect(service.isFavorite(rick.id)).toBe(true);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual([rick]);
  });

  it('ignora personajes duplicados por id', () => {
    const service = new FavoritesService();
    service.add(rick);
    service.add({ ...rick, name: 'Rick duplicado' });

    expect(service.favorites().length).toBe(1);
    expect(service.favorites()[0].name).toBe('Rick Sanchez');
  });

  it('elimina un personaje y actualiza el storage', () => {
    const service = new FavoritesService();
    service.add(rick);
    service.add(morty);
    service.remove(rick.id);

    expect(service.favorites()).toEqual([morty]);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual([morty]);
  });

  it('alterna un personaje con toggle', () => {
    const service = new FavoritesService();

    service.toggle(rick);
    expect(service.isFavorite(rick.id)).toBe(true);

    service.toggle(rick);
    expect(service.isFavorite(rick.id)).toBe(false);
  });

  it('carga los favoritos guardados al instanciarse', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([rick]));

    const service = new FavoritesService();

    expect(service.favorites()).toEqual([rick]);
  });

  it('arranca vacío si el JSON guardado está corrupto', () => {
    localStorage.setItem(STORAGE_KEY, '{not valid json');

    const service = new FavoritesService();

    expect(service.favorites()).toEqual([]);
  });

  it('ignora entradas guardadas sin id numérico', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([{ name: 'invalid' }, rick]));

    const service = new FavoritesService();

    expect(service.favorites()).toEqual([rick]);
  });
});
