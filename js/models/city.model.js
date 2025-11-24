/**
 * city.model.js
 * Modelo para representar una ciudad en la aplicación de calidad del aire
 * Autor: Jabier Zurro Aduriz
 * Fecha: 14/11/2025
 * Asignatura: DWEC
 */

export class City {
    constructor(id, name, country, lat, lon, population) {
        this.id = parseInt(id)
        this.name = name
        this.country = country
        this.lat = parseFloat(lat)
        this.lon = parseFloat(lon)
        this.population = parseInt(population)
    }
}