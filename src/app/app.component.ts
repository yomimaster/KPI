import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  standalone: true, // <--- Asegúrate de que esta línea esté presente
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  constructor() {}
}