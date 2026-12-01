export type TipoCambio = 'Estándar' | 'Normal' | 'Emergencia';
export type Riesgo = 'Bajo' | 'Medio' | 'Alto';
export type EstadoCambio = 'Pendiente' | 'Aprobado' | 'Rechazado' | 'En ejecución' | 'Bloqueado' | 'Pendiente de pase' | 'Incidente abierto' | 'Cerrado' | 'Revertido';
export type Escenario = 'exito' | 'seguridad' | 'pruebas' | 'incidente';
export type EstadoEtapa = 'Pendiente' | 'Ejecutando' | 'Correcto' | 'Fallido' | 'Autorización';

export interface Cambio {
    id: string;
    solicitud: string;
    descripcion: string;
    justificacion: string;
    tipo: TipoCambio;
    riesgo: Riesgo;
    estado: EstadoCambio;
    aprobacion: string;
    version: string;
}

export interface Etapa {
    nombre: string;
    estado: EstadoEtapa;
}

export interface Incidente {
    id: string;
    rfc: string;
    version: string;
    versionAnterior: string;
    estado: 'Abierto' | 'En atención' | 'Resuelto';
    respuesta: number | null;
}

export interface Version {
    version: string;
    rfc: string;
    ambiente: string;
    resultado: string;
}

export interface Entrega {
    fallida: boolean;
    horas: number;
    criticas: number;
}
