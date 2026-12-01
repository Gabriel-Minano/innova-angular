import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Escenario } from '../../models/simulacion';
import { controlesSeguridad } from '../../data/datos';
import { SimulacionService } from '../../services/simulacionService';

@Component({
    selector: 'app-pipeline',
    imports: [FormsModule, RouterLink],
    templateUrl: './pipeline.html',
    styleUrl: './pipeline.css'
})
export class Pipeline {
    simulacion = inject(SimulacionService);
    escenario: Escenario = 'exito';
    controles = controlesSeguridad;
}
