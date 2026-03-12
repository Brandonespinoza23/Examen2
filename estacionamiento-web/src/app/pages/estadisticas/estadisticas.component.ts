import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-estadisticas',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './estadisticas.component.html',
  styleUrls: ['./estadisticas.component.css']
})
export class EstadisticasComponent implements OnInit {

  totalRecaudado: number = 0;
  vehiculosIngresados: number = 0;
  historial: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.cargarEstadisticas();
  }

  cargarEstadisticas() {
    this.http.get('http://localhost:3000/api/estadisticas')
      .subscribe({
        next: (data: any) => {
          this.totalRecaudado = data.total_recaudado;
          this.historial = data.historial;
          // Total de vehículos que han ingresado históricamente
          this.vehiculosIngresados = this.historial.length;
        },
        error: (err) => {
          console.error('Error al cargar estadísticas', err);
        }
      });
  }

}