import { Routes } from '@angular/router';
import { Inicio } from './pages/inicio/inicio';
import { Cambios } from './pages/cambios/cambios';
import { Pipeline } from './pages/pipeline/pipeline';
import { Incidentes } from './pages/incidentes/incidentes';
import { Configuracion } from './pages/configuracion/configuracion';

export const routes: Routes = [
    { path: '', component: Inicio },
    { path: 'cambios', component: Cambios },
    { path: 'pipeline', component: Pipeline },
    { path: 'incidentes', component: Incidentes },
    { path: 'configuracion', component: Configuracion },
    { path: '**', redirectTo: '' }
];
