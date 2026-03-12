import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Estacionamiento } from '../interfaces/estacionamiento';

@Injectable({
  providedIn: 'root'
})
export class EstacionamientoService {

  API_URI='/api/registros'

  constructor(private http:HttpClient) { }

  getRegistros(){
    return this.http.get(this.API_URI);
  }

  crearRegistro(data:Estacionamiento){
    return this.http.post(this.API_URI,data);
  }

  getAutos(){

  return this.http.get('/api/autos')

  }
}