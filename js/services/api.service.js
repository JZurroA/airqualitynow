/**
 * api.service.js
 * Servicio para realizar consultas a la API de calidad del aire
 * Autor: Jabier Zurro Aduriz
 * Fecha: 12/11/2025
 * Asignatura: DWEC
 */

const URL = "https://air-quality-api.open-meteo.com/v1/air-quality"
const DEFAULT_HOURLY = "pm2_5,pm10"
const DEFAULT_TIMEZONE = "auto"


// Realiza una consulta a la API de calidad del aire
function getAirQuality(lat, lon, options) {
    options = options || {}
    const {
        hourly = DEFAULT_HOURLY,
        pastDays = 0,
        forecastDays = 0,
        timezone = DEFAULT_TIMEZONE
    } = options;

    return $.ajax({
        url: URL,
        method: "GET",
        data: {
            latitude: lat,
            longitude: lon,
            hourly,
            past_days: pastDays,
            forecast_days: forecastDays,
            timezone
        }
    })
}

// Maneja errores de la API
function handleApiError(error) {
    console.error("Error al conectar con la API:", error)
    alert("No se pudo conectar con el servicio de calidad del aire. Inténtalo más tarde.")
}

// Exporta las funciones del servicio
export const ApiService = {
    getAirQuality,
    handleApiError
}