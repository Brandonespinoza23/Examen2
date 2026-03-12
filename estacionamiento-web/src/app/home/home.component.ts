import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EstacionamientoService } from '../services/estacionamiento.service';
import { Estacionamiento } from '../interfaces/estacionamiento';

@Component({
  selector: 'app-home',
  standalone:true,
  imports:[CommonModule,FormsModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {

registro:Estacionamiento={
cliente:'',
modelo:'',
color:'',
placa:'',
cajon:0
}

constructor(private service:EstacionamientoService){}

crearRegistro(){

this.service.crearRegistro(this.registro)
.subscribe(res=>{
console.log(res)
alert("Vehiculo registrado")
})

}

}