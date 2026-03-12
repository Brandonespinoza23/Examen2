import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { jsPDF } from 'jspdf';

@Component({
  selector: 'app-entradas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './entradas.component.html',
  styleUrls: ['./entradas.component.css']
})
export class EntradasComponent {

  entrada = {
    cliente: {
      nombre: '',
      telefono: ''
    },
    vehiculo: {
      placa: '',
      tipo: '',
      modelo: '',
      color: ''
    },
    cajon_id: ''
  }

  cajones: any[] = [];
  ocupados: number[] = [];

  constructor(private http: HttpClient) {
    this.generarCajones();
    this.obtenerOcupados();
  }

  generarCajones() {
    this.cajones = [
      // Columna Izquierda - Horizontales (rot: 90), Numerados de abajo hacia arriba (Alineados y bajados)
      { id: 1, x: 20, y: 390, rot: 90, labelRot: 180, label: '01' }, 
      { id: 2, x: 20, y: 300, rot: 90, labelRot: 180, label: '02' }, 
      { id: 3, x: 20, y: 210, rot: 90, labelRot: 180, label: '03' }, 
      { id: 4, x: 20, y: 120, rot: 90, labelRot: 180, label: '04' }, 
      
      // Fila Superior - Verticales (rot: 0), Numerados de izquierda a derecha (Más compactos para visibilidad)
      { id: 5, x: 130, y: 20, rot: 0, labelRot: 0, label: '05' },
      { id: 6, x: 210, y: 20, rot: 0, labelRot: 0, label: '06' },
      { id: 7, x: 290, y: 20, rot: 0, labelRot: 0, label: '07' },
      { id: 8, x: 370, y: 20, rot: 0, labelRot: 0, label: '08' },
      { id: 9, x: 450, y: 20, rot: 0, labelRot: 0, label: '09' },

      // Columna Derecha - Horizontales (rot: 90), Numerados de arriba hacia abajo
      { id: 10, x: 550, y: 120, rot: 90, labelRot: 0, label: '10' },
      { id: 11, x: 550, y: 210, rot: 90, labelRot: 0, label: '11' },
    ];
  }

  obtenerOcupados() {
    // Consultar autos actualmente estacionados para marcar los cajones como ocupados
    this.http.get('http://localhost:3000/api/autos')
      .subscribe((res: any) => {
        this.ocupados = res.map((a: any) => a.numero_cajon);
      });
  }

  seleccionarCajon(id: number) {
    if (this.ocupados.includes(id)) {
      alert("Este cajón ya está ocupado");
      return;
    }
    this.entrada.cajon_id = id.toString();
  }

  registrarEntrada() {
    this.http.post('http://localhost:3000/entradas', this.entrada)
      .subscribe({
        next: (res) => {
          this.generarTicketPDF(this.entrada);
          alert("Entrada registrada correctamente. Descargando Ticket...");
          console.log(res);
          this.obtenerOcupados(); // Refrescar mapa
          this.limpiarFormulario();
        },
        error: (err) => {
          console.error(err);
          alert("Error al registrar entrada");
        }
      });
  }

  generarTicketPDF(datos: any) {
    const doc = new jsPDF({
      unit: 'mm',
      format: [80, 150] // Ticket format
    });

    const now = new Date();
    const fecha = now.toLocaleDateString();
    const hora = now.toLocaleTimeString();

    // Estilos y Logo
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('SISTEMA NOVA', 40, 10, { align: 'center' });
    
    doc.setFontSize(10);
    doc.text('Estacionamiento Premium', 40, 15, { align: 'center' });

    // Contacto y Dirección
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('Tel: 477-9080927', 40, 22, { align: 'center' });
    doc.text('Calle Torre Bisbal 134, Col. Villa de las Torres', 40, 26, { align: 'center' });
    doc.text('León, Guanajuato', 40, 30, { align: 'center' });

    doc.setLineWidth(0.5);
    doc.line(5, 35, 75, 35);

    // Datos del Ticket
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('TICKET DE ENTRADA', 40, 42, { align: 'center' });

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`Fecha: ${fecha}`, 10, 50);
    doc.text(`Hora: ${hora}`, 10, 55);
    doc.text(`Cajón Asignado: #${datos.cajon_id}`, 10, 60);

    doc.line(5, 65, 75, 65);

    doc.setFont('helvetica', 'bold');
    doc.text('DATOS DEL VEHÍCULO', 10, 72);
    doc.setFont('helvetica', 'normal');
    doc.text(`Placa: ${datos.vehiculo.placa}`, 10, 78);
    doc.text(`Tipo: ${datos.vehiculo.tipo}`, 10, 83);
    doc.text(`Modelo: ${datos.vehiculo.modelo}`, 10, 88);
    doc.text(`Color: ${datos.vehiculo.color}`, 10, 93);
    doc.text(`Cliente: ${datos.cliente.nombre}`, 10, 98);

    doc.line(5, 105, 75, 105);

    // Aviso de Privacidad
    doc.setFontSize(6);
    const aviso = "AVISO DE PRIVACIDAD Y REGLAMENTO: El establecimiento no se hace responsable por objetos dejados en el interior del vehículo, ni por daños mecánicos, eléctricos, golpes o robos parciales o totales que el vehículo pudiera sufrir durante su estancia. Este boleto es el comprobante único para la entrega del vehículo. En caso de extravío de este boleto, el usuario deberá acreditar fehacientemente la propiedad del vehículo y pagar el costo de reposición del boleto más el tiempo de estancia. Al estacionar su vehículo, usted acepta los términos y condiciones de este reglamento.";
    
    const splitText = doc.splitTextToSize(aviso, 70);
    doc.text(splitText, 5, 110);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('¡GRACIAS POR SU PREFERENCIA!', 40, 140, { align: 'center' });

    doc.save(`ticket_${datos.vehiculo.placa}_${now.getTime()}.pdf`);
  }

  limpiarFormulario() {
    this.entrada = {
      cliente: { nombre: '', telefono: '' },
      vehiculo: { placa: '', tipo: '', modelo: '', color: '' },
      cajon_id: ''
    };
  }
}