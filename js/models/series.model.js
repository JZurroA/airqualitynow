/**
 * series.model.js
 * Modelo para representar una serie de mediciones en la aplicación de calidad del aire
 * Autor: Jabier Zurro Aduriz
 * Fecha: 14/11/2025
 * Asignatura: DWEC
 */

export class Series {
    constructor(pollutant, measurements) {
        this.pollutant = pollutant;      // "pm2_5", "pm10"
        this.measurements = measurements; // Array de Measurement
    }
}