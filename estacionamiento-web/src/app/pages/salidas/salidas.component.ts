import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-salidas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './salidas.component.html',
  styleUrls: ['./salidas.component.css']
})
export class SalidasComponent implements OnInit {

  autos: any[] = [];
  
  // Estado para la modificación inline
  editableId: number | null = null;

  // Estado para el modal de cobro
  showModal: boolean = false;
  cobroActual: any = null;
  cantidadRecibida: number | null = null;
  cambioCalculado: number | null = null;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.cargarAutos();
  }

  cargarAutos() {
    this.http.get('http://localhost:3000/api/autos')
      .subscribe((data: any) => {
        this.autos = data;
      });
  }

  // --- FLUJO DE MODIFICAR ---
  activarEdicion(auto: any) {
    this.editableId = auto.id_registro;
  }

  guardarModificacion(auto: any) {
    this.http.put(`http://localhost:3000/api/modificar/${auto.id_registro}`, auto)
      .subscribe({
        next: () => {
          alert('Registro actualizado correctamente');
          this.editableId = null;
        },
        error: (err) => console.error(err)
      });
  }

  cancelarEdicion() {
    this.editableId = null;
    this.cargarAutos(); // recargar para descartar cambios en memoria
  }

  // --- FLUJO DE SALIDA ---
  darSalida(auto: any) {
    this.http.put(`http://localhost:3000/api/salida/${auto.id_registro}`, {})
      .subscribe({
        next: (res: any) => {
          auto.hora_salida = res.hora_salida;
          alert('Hora de salida registrada');
        },
        error: (err) => console.error(err)
      });
  }

  // --- FLUJO DE COBRO ---
  abrirModalCobro(auto: any) {
    const entrada = new Date(auto.hora_entrada);
    const salida = new Date(auto.hora_salida);
    
    // Calcular diferencia en milisegundos
    const diffMs = salida.getTime() - entrada.getTime();
    
    // Obtener horas totales (redondeando hacia arriba si hay minutos extra)
    // Ejemplo: 1 hora 1 min = 2 horas cobradas
    const diffHours = Math.ceil(diffMs / (1000 * 60 * 60)) || 1; // Mínimo 1 hora
    const costoFinal = diffHours * 15; // $15 la hora

    this.cobroActual = {
      ...auto,
      horas_cobradas: diffHours,
      total_a_pagar: costoFinal
    };
    
    this.cantidadRecibida = null;
    this.cambioCalculado = null;
    this.showModal = true;
  }

  calcularCambio() {
    if (this.cantidadRecibida !== null && this.cantidadRecibida >= this.cobroActual.total_a_pagar) {
      this.cambioCalculado = this.cantidadRecibida - this.cobroActual.total_a_pagar;
    } else {
      this.cambioCalculado = null;
    }
  }

  cerrarModal() {
    this.showModal = false;
    this.cobroActual = null;
  }

  confirmarCobro() {
    if (this.cantidadRecibida === null || this.cantidadRecibida < this.cobroActual.total_a_pagar) {
      alert('La cantidad recibida no cubre el total.');
      return;
    }

    this.http.put(`http://localhost:3000/api/cobrar/${this.cobroActual.id_registro}`, {})
      .subscribe({
        next: () => {
          alert('Cobro procesado correctamente.');
          this.cerrarModal();
          this.cargarAutos(); // Quita el carro de la pantalla
        },
        error: (err) => console.error(err)
      });
  }
}