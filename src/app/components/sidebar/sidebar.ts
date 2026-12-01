import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { SimulacionService } from '../../services/simulacionService';

@Component({
    selector: 'app-sidebar',
    imports: [RouterLink, RouterLinkActive],
    templateUrl: './sidebar.html',
    styleUrl: './sidebar.css'
})
export class Sidebar {
    simulacion = inject(SimulacionService);
    private router = inject(Router);

    reiniciar(): void {
        if (confirm('¿Reiniciar los datos de la demostración?')) {
            this.simulacion.reiniciar();
            this.router.navigateByUrl('/');
        }
    }
}
