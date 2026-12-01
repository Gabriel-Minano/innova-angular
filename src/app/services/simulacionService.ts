import { Injectable, computed, signal } from '@angular/core';
import { Cambio, Entrega, Escenario, EstadoCambio, EstadoEtapa, Incidente, Riesgo, TipoCambio, Version } from '../models/simulacion';
import { entregasIniciales, etapasIniciales, recuperacionesIniciales, versionesIniciales } from '../data/datos';

@Injectable({ providedIn: 'root' })
export class SimulacionService {
    cambios = signal<Cambio[]>([]);
    incidentes = signal<Incidente[]>([]);
    versiones = signal<Version[]>([...versionesIniciales]);
    etapas = signal(etapasIniciales.map(etapa => ({ ...etapa })));
    seguridad = signal<string[]>(Array(4).fill('Pendiente'));
    actividad = signal<string[]>([]);
    logs = signal<string[]>([]);
    produccion = signal('1.0.0');
    pruebas = signal('1.0.0');
    ejecutando = signal(false);

    private entregas = signal<Entrega[]>([...entregasIniciales]);
    private recuperaciones = signal([...recuperacionesIniciales]);
    private secuenciaVersion = 0;
    private ejecucion = 0;
    private escenario: Escenario = 'exito';

    actual = computed(() => this.cambios().at(-1));
    disponible = computed(() => {
        const cambio = this.actual();
        return !cambio || ['Cerrado', 'Rechazado', 'Revertido'].includes(cambio.estado);
    });
    incidentesAbiertos = computed(() => this.incidentes().filter(i => i.estado !== 'Resuelto').length);
    indicadores = computed(() => {
        const entregas = this.entregas();
        const fallidas = entregas.filter(e => e.fallida).length;
        const lead = entregas.reduce((total, e) => total + e.horas, 0) / entregas.length;
        const frecuencia = entregas.length - fallidas;
        const tasa = fallidas / entregas.length * 100;
        const recuperaciones = this.recuperaciones();
        const mttr = recuperaciones.reduce((total, n) => total + n, 0) / recuperaciones.length;
        const criticas = entregas.reduce((total, e) => total + e.criticas, 0);

        return [
            { nombre: 'Lead Time for Changes', valor: lead.toFixed(1) + ' h', meta: 'Base: 10 h · Meta: ≤ 8 h', cumple: lead <= 8 },
            { nombre: 'Deployment Frequency', valor: String(frecuencia), meta: 'Base: 15 · Meta: ≥ 18', cumple: frecuencia >= 18 },
            { nombre: 'Change Failure Rate', valor: tasa.toFixed(1) + ' %', meta: 'Meta: inferior al 15 %', cumple: tasa < 15 },
            { nombre: 'MTTR', valor: mttr.toFixed(0) + ' min', meta: 'Base: 60 min · Meta: ≤ 48 min', cumple: mttr <= 48 },
            { nombre: 'Vulnerabilidades críticas', valor: String(criticas), meta: 'Meta: 0 en producción', cumple: criticas === 0 }
        ];
    });

    registrar(descripcion: string, justificacion: string, tipo: TipoCambio, riesgo: Riesgo): void {
        if (!this.disponible() || !descripcion.trim() || !justificacion.trim() || (tipo === 'Estándar' && riesgo !== 'Bajo')) return;

        const numero = String(this.cambios().length + 1).padStart(3, '0');
        const cambio: Cambio = {
            id: 'RFC-' + numero,
            solicitud: 'REQ-' + numero,
            descripcion: descripcion.trim(),
            justificacion: justificacion.trim(),
            tipo,
            riesgo,
            estado: tipo === 'Estándar' ? 'Aprobado' : 'Pendiente',
            aprobacion: tipo === 'Estándar' ? 'Procedimiento preautorizado' : 'Pendiente',
            version: '—'
        };

        this.cambios.update(lista => [...lista, cambio]);
        this.limpiarPipeline();
        this.registrarEvento(`${cambio.solicitud} registrada y vinculada a ${cambio.id}.`);
        if (tipo === 'Estándar') this.registrarEvento('Cambio estándar preautorizado.');
    }

    aprobar(): void {
        const cambio = this.actual();
        if (cambio?.estado !== 'Pendiente') return;
        const aprobacion = cambio.tipo === 'Emergencia' ? 'Autorización acelerada' : 'Responsable de cambios';
        this.actualizarCambio({ estado: 'Aprobado', aprobacion });
        this.registrarEvento(`${cambio.id} aprobado: ${aprobacion}.`);
    }

    rechazar(): void {
        if (this.actual()?.estado !== 'Pendiente') return;
        this.actualizarCambio({ estado: 'Rechazado', aprobacion: 'Rechazado' });
        this.registrarEvento('RFC rechazado. El pipeline no puede ejecutarse.');
    }

    async iniciar(escenario: Escenario, reintento = false): Promise<void> {
        const cambio = this.actual();
        if (this.ejecutando() || !cambio || cambio.estado !== (reintento ? 'Bloqueado' : 'Aprobado')) return;

        this.escenario = reintento ? 'exito' : escenario;
        const id = ++this.ejecucion;
        this.limpiarPipeline(reintento);
        //Cada nueva compilación tiene una versión candidata identificable
        const version = `1.0.${++this.secuenciaVersion}`;
        this.actualizarCambio({ estado: 'En ejecución', version });
        this.ejecutando.set(true);
        this.registrarEvento(`${cambio.id} · v${version}: ${reintento ? 'corrección simulada y reintento' : 'inicio de CI/CD'}.`);

        for (let i = 0; i < this.etapas().length; i++) {
            if (i === 6 && cambio.tipo !== 'Estándar') {
                this.marcarEtapa(i, 'Autorización');
                this.actualizarCambio({ estado: 'Pendiente de pase' });
                this.ejecutando.set(false);
                this.registrarEvento('Validaciones correctas. Pendiente de autorización de producción.');
                return;
            }

            this.marcarEtapa(i, 'Ejecutando');
            await this.esperar();
            if (id !== this.ejecucion) return;

            if (i === 2 && this.escenario === 'pruebas') {
                this.bloquear(i, 'Prueba unitaria fallida. Quality gate bloqueado.');
                return;
            }
            if (i === 3) {
                this.seguridad.set(['Sin hallazgos críticos', 'Sin hallazgos críticos', this.escenario === 'seguridad' ? 'Crítica detectada' : 'Sin hallazgos críticos', 'Pendiente']);
                if (this.escenario === 'seguridad') {
                    this.bloquear(i, 'SCA: vulnerabilidad crítica. Romper el Build.');
                    return;
                }
            }
            if (i === 4) {
                this.pruebas.set(version);
                this.versiones.update(lista => [...lista, { version, rfc: cambio.id, ambiente: 'Pruebas', resultado: 'Liberación candidata' }]);
            }
            if (i === 5) this.seguridad.update(lista => lista.map((valor, n) => n === 3 ? 'Sin hallazgos críticos' : valor));
            if (i === 7) {
                this.desplegar();
                return;
            }
            this.marcarEtapa(i, 'Correcto');
            this.registrarEvento(`${this.etapas()[i].nombre}: correcto.`);
        }
    }

    async autorizarPase(): Promise<void> {
        if (this.actual()?.estado !== 'Pendiente de pase' || this.ejecutando()) return;
        const id = this.ejecucion;
        this.ejecutando.set(true);
        this.actualizarCambio({ estado: 'En ejecución' });
        this.marcarEtapa(6, 'Correcto');
        this.registrarEvento('Pase autorizado por responsable de cambios y Operaciones.');
        this.marcarEtapa(7, 'Ejecutando');
        await this.esperar();
        if (id === this.ejecucion) this.desplegar();
    }

    atender(id: string): void {
        const incidente = this.incidentes().find(i => i.id === id);
        if (incidente?.estado !== 'Abierto') return;
        this.incidentes.update(lista => lista.map(i => i.id === id ? { ...i, estado: 'En atención', respuesta: 5 } : i));
        this.registrarEvento(`${id}: primera respuesta a los 5 minutos simulados. Asignado a Operaciones.`);
    }

    rollback(id: string): void {
        const incidente = this.incidentes().find(i => i.id === id);
        if (incidente?.estado !== 'En atención' || this.actual()?.id !== incidente.rfc) return;
        this.produccion.set(incidente.versionAnterior);
        this.incidentes.update(lista => lista.map(i => i.id === id ? { ...i, estado: 'Resuelto' } : i));
        this.recuperaciones.update(lista => [...lista, 12]);
        this.versiones.update(lista => [...lista, { version: incidente.versionAnterior, rfc: incidente.rfc, ambiente: 'Producción', resultado: 'Rollback exitoso' }]);
        this.actualizarCambio({ estado: 'Revertido' });
        this.registrarEvento(`${id}: rollback a v${incidente.versionAnterior}. Servicio recuperado en 12 minutos simulados.`);
        this.registrarEvento('Incidente cerrado. CMDB actualizada. Análisis de causa raíz pendiente en el backlog.');
    }

    reiniciar(): void {
        //Invalida cualquier etapa asíncrona pendiente
        this.ejecucion++;
        this.secuenciaVersion = 0;
        this.cambios.set([]);
        this.incidentes.set([]);
        this.versiones.set([...versionesIniciales]);
        this.entregas.set([...entregasIniciales]);
        this.recuperaciones.set([...recuperacionesIniciales]);
        this.produccion.set('1.0.0');
        this.pruebas.set('1.0.0');
        this.actividad.set([]);
        this.limpiarPipeline();
    }

    private desplegar(): void {
        const cambio = this.actual();
        if (!cambio) return;
        const anterior = this.produccion();
        const fallida = this.escenario === 'incidente';
        this.produccion.set(cambio.version);
        this.entregas.update(lista => [...lista, { fallida, horas: 6, criticas: 0 }]);
        this.versiones.update(lista => [...lista, { version: cambio.version, rfc: cambio.id, ambiente: 'Producción', resultado: fallida ? 'Fallido en monitoreo' : 'Despliegue exitoso' }]);
        this.marcarEtapa(7, fallida ? 'Fallido' : 'Correcto');
        this.ejecutando.set(false);

        if (fallida) {
            const id = 'INC-' + String(this.incidentes().length + 1).padStart(3, '0');
            this.incidentes.update(lista => [...lista, { id, rfc: cambio.id, version: cambio.version, versionAnterior: anterior, estado: 'Abierto', respuesta: null }]);
            this.actualizarCambio({ estado: 'Incidente abierto' });
            this.registrarEvento(`Monitoreo: HTTP 500. Service Desk registra ${id} de prioridad crítica.`);
        } else {
            this.actualizarCambio({ estado: 'Cerrado' });
            this.registrarEvento('Despliegue exitoso. CMDB actualizada y RFC cerrado.');
        }
        if (cambio.tipo === 'Emergencia') this.registrarEvento('Revisión posterior de emergencia pendiente de seguimiento.');
    }

    private bloquear(indice: number, mensaje: string): void {
        this.marcarEtapa(indice, 'Fallido');
        this.actualizarCambio({ estado: 'Bloqueado' });
        this.ejecutando.set(false);
        this.registrarEvento(mensaje + ' Producción no modificada.');
    }

    private marcarEtapa(indice: number, estado: EstadoEtapa): void {
        this.etapas.update(lista => lista.map((etapa, i) => i === indice ? { ...etapa, estado } : etapa));
    }

    private actualizarCambio(datos: Partial<Cambio>): void {
        const id = this.actual()?.id;
        this.cambios.update(lista => lista.map(cambio => cambio.id === id ? { ...cambio, ...datos } : cambio));
    }

    private registrarEvento(mensaje: string): void {
        const evento = new Date().toLocaleTimeString('es-PE', { hour12: false }) + ' · ' + mensaje;
        this.actividad.update(lista => [evento, ...lista]);
        this.logs.update(lista => [...lista, evento]);
    }

    private limpiarPipeline(conservarLogs = false): void {
        this.etapas.set(etapasIniciales.map(etapa => ({ ...etapa })));
        this.seguridad.set(Array(4).fill('Pendiente'));
        this.ejecutando.set(false);
        if (!conservarLogs) this.logs.set([]);
    }

    private esperar(): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, 650));
    }
}
