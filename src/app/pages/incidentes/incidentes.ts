import { Component, inject } from '@angular/core';
import { sla } from '../../data/datos';
import { SimulacionService } from '../../services/simulacionService';

@Component({
    selector: 'app-incidentes',
    imports: [],
    templateUrl: './incidentes.html',
    styleUrl: './incidentes.css'
})
export class Incidentes {
    simulacion = inject(SimulacionService);
    acuerdos = sla;
}
