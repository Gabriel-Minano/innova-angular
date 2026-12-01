import { Component, inject } from '@angular/core';
import { SimulacionService } from '../../services/simulacionService';

@Component({
    selector: 'app-configuracion',
    imports: [],
    templateUrl: './configuracion.html',
    styleUrl: './configuracion.css'
})
export class Configuracion {
    simulacion = inject(SimulacionService);
}
