import { Component } from '@angular/core';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, 
  IonItem, IonLabel, IonSelect, IonSelectOption, IonButton 
} from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, 
    IonItem, IonLabel, IonSelect, IonSelectOption, IonButton
  ],
})
export class HomePage {
 
  departamento: string = '';
  archivoSeleccionado: File | null = null;

  constructor(private http: HttpClient) {}


  onFileSelected(event: any) {
    this.archivoSeleccionado = event.target.files[0];
    console.log('Archivo seleccionado:', this.archivoSeleccionado);
  }


  subirKPI() {
    if (!this.archivoSeleccionado || !this.departamento) {
      alert('Por favor selecciona un departamento y un archivo.');
      return;
    }

    const formData = new FormData();
    
    formData.append('kpi', this.archivoSeleccionado);

    // Cambia localhost por la IP de la PC 
    const SERVER_URL = `http://172.30.71.108:3000/upload/${this.departamento}`;

    this.http.post(SERVER_URL, formData).subscribe({
      next: (res) => {
        alert('¡KPI de ' + this.departamento + ' actualizado con éxito!');
      },
      error: (err) => {
        console.error('Error al subir:', err);
        alert('Error al conectar con el servidor.');
      }
    });
  }
}