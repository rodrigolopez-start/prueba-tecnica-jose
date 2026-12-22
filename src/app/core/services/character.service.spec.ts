import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ApiResponse, Character } from '../models/character.model';
import { CharacterService } from './character.service';

const API_URL = 'https://rickandmortyapi.com/api/character';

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

const pageResponse: ApiResponse<Character> = {
  info: { count: 1, pages: 1, next: null, prev: null },
  results: [rick],
};

describe('CharacterService', () => {
  let service: CharacterService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(CharacterService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('solicita personajes con page, name recortado y status', () => {
    let result: ApiResponse<Character> | undefined;
    service
      .getCharacters({ page: 2, name: '  rick  ', status: 'alive' })
      .subscribe((response) => (result = response));

    const req = httpMock.expectOne(
      (request) =>
        request.url === API_URL &&
        request.params.get('page') === '2' &&
        request.params.get('name') === 'rick' &&
        request.params.get('status') === 'alive',
    );
    expect(req.request.method).toBe('GET');
    req.flush(pageResponse);

    expect(result).toEqual(pageResponse);
  });

  it('omite los parámetros opcionales vacíos', () => {
    service.getCharacters({ name: '   ' }).subscribe();

    const req = httpMock.expectOne(API_URL);
    expect(req.request.params.keys()).toEqual([]);
    req.flush(pageResponse);
  });

  it('devuelve una página vacía cuando la API responde 404', () => {
    let result: ApiResponse<Character> | undefined;
    service.getCharacters({ name: 'nobody' }).subscribe((response) => (result = response));

    const req = httpMock.expectOne((request) => request.url === API_URL);
    req.flush({ error: 'There is nothing here' }, { status: 404, statusText: 'Not Found' });

    expect(result).toEqual({
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    });
  });

  it('propaga los errores distintos de 404', () => {
    let errorStatus: number | undefined;
    service.getCharacters().subscribe({
      error: (error) => (errorStatus = error.status),
    });

    const req = httpMock.expectOne(API_URL);
    req.flush({ error: 'boom' }, { status: 500, statusText: 'Server Error' });

    expect(errorStatus).toBe(500);
  });

  it('obtiene un personaje por id', () => {
    let result: Character | undefined;
    service.getCharacterById(rick.id).subscribe((character) => (result = character));

    const req = httpMock.expectOne(`${API_URL}/${rick.id}`);
    expect(req.request.method).toBe('GET');
    req.flush(rick);

    expect(result).toEqual(rick);
  });
});
