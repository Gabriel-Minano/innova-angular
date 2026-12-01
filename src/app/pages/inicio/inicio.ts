import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SimulacionService } from '../../services/simulacionService';

@Component({
    selector: 'app-inicio',
    imports: [RouterLink],
    templateUrl: './inicio.html',
    styleUrl: './inicio.css'
})
export class Inicio {
    simulacion = inject(SimulacionService);
}
