import { Component, Input } from '@angular/core';
import { Logement } from '../model/logement';

// Carte d'un logement. Les boutons d'action sont fournis par la page
// qui utilise la carte (contenu place entre les balises <app-carte-logement>).
@Component({
  selector: 'app-carte-logement',
  templateUrl: './carte-logement.html',
})
export class CarteLogement {
  @Input({ required: true }) logement!: Logement;
}
