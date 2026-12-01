import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Riesgo, TipoCambio } from '../../models/simulacion';
import { SimulacionService } from '../../services/simulacionService';

@Component({
    selector: 'app-cambios',
    imports: [FormsModule, RouterLink],
    templateUrl: './cambios.html',
    styleUrl: './cambios.css'
})
export class Cambios {
    simulacion = inject(SimulacionService);
    descripcion = 'Optimizar API de integración de clientes';
    justificacion = 'Mejorar el tiempo de respuesta de la API';
    tipo: TipoCambio = 'Normal';
    riesgo: Riesgo = 'Medio';

    cambiarTipo(): void {
        if (this.tipo === 'Estándar') this.riesgo = 'Bajo';
        if (this.tipo === 'Emergencia') this.riesgo = 'Alto';
    }

    registrar(): void {
        this.simulacion.registrar(this.descripcion, this.justificacion, this.tipo, this.riesgo);
    }
}
