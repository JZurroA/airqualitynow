/**
 * measurement.model.js
 * Modelo para representar una medición en la aplicación de calidad del aire
 * Autor: Jabier Zurro Aduriz
 * Fecha: 14/11/2025
 * Asignatura: DWEC
 */

export class Measurement {
    constructor(time, pollutant, value) {
        this.time = time
        this.pollutant = pollutant
        this.value = parseFloat(value)
    }
}