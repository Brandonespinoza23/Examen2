import { Routes } from '@angular/router';

import { LoginComponent } from './pages/login/login.component';
import { IndexComponent } from './pages/index/index.component';
import { EntradasComponent } from './pages/entradas/entradas.component';
import { SalidasComponent } from './pages/salidas/salidas.component';
import { EstadisticasComponent } from './pages/estadisticas/estadisticas.component';

export const routes: Routes = [

{
path:'',
component:LoginComponent
},

{
path:'dashboard',
component:IndexComponent
},

{
path:'entradas',
component:EntradasComponent
},

{
path:'salidas',
component:SalidasComponent
},

{
path:'estadisticas',
component:EstadisticasComponent
}

];