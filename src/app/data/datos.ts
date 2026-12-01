import { Entrega, Etapa, Version } from '../models/simulacion';

export const etapasIniciales: Etapa[] = [
    { nombre: 'Git y Pull Request', estado: 'Pendiente' },
    { nombre: 'Compilación', estado: 'Pendiente' },
    { nombre: 'Pruebas unitarias y calidad', estado: 'Pendiente' },
    { nombre: 'Seguridad: secretos, SAST y SCA', estado: 'Pendiente' },
    { nombre: 'Liberación y staging', estado: 'Pendiente' },
    { nombre: 'Aceptación y DAST', estado: 'Pendiente' },
    { nombre: 'Autorización de producción', estado: 'Pendiente' },
    { nombre: 'Despliegue y monitoreo', estado: 'Pendiente' }
];

export const controlesSeguridad = ['Detección de secretos', 'SAST · Código fuente', 'SCA · Dependencias', 'DAST · Ambiente de pruebas'];

//Historial ilustrativo de un periodo de evaluación, no mediciones reales
export const entregasIniciales: Entrega[] = Array.from({ length: 20 }, (_, i) => ({
    fallida: i === 19,
    horas: 7,
    criticas: 0
}));

export const recuperacionesIniciales = [40];
export const versionesIniciales: Version[] = [
    { version: '1.0.0', rfc: '—', ambiente: 'Producción', resultado: 'Versión inicial estable' }
];

export const sla = [
    { prioridad: 'Crítica', respuesta: '15 minutos' },
    { prioridad: 'Alta', respuesta: '1 hora' },
    { prioridad: 'Media', respuesta: '4 horas' },
    { prioridad: 'Baja', respuesta: '8 horas laborables' }
];
