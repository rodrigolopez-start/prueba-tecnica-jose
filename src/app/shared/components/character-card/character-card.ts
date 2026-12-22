import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Character } from '../../../core/models/character.model';

@Component({
  selector: 'app-character-card',
  imports: [RouterLink],
  templateUrl: './character-card.html',
  styleUrl: './character-card.scss',
})
export class CharacterCard {
  // Presentacional: el padre es dueño del estado de favorito y decide qué hacer al alternarlo,
  // así la tarjeta se reutiliza tanto en el listado como en la vista de favoritos.
  readonly character = input.required<Character>();
  readonly isFavorite = input(false);
  readonly favoriteToggled = output<Character>();

  protected toggleFavorite(): void {
    this.favoriteToggled.emit(this.character());
  }
}
