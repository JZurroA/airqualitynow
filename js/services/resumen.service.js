/**
 * resumen.service.js
 * Servicio para obtener y resumir la calidad del aire de una ciudad
 * Autor: Jabier Zurro Aduriz
 * Fecha: 14/11/2025
 * Asignatura: DWEC
 */

import { ApiService } from "./api.service.js"

// Umbrales simplificados para PM2.5 (µg/m³)
const PM25_THRESHOLDS = {
    VERY_GOOD: 10,
    GOOD: 25,
    MODERATE: 50,
    POOR: 75
}

// Caché en memoria de resúmenes por id de ciudad
const summaryCache = {}

/**
 * Clasifica la calidad del aire en función del valor de PM2.5.
 * Devuelve un objeto con etiqueta y clase CSS para la tabla.
 */
function classifyAirQualityByPm25(pm25) {
    if (pm25 == null || isNaN(pm25)) {
        return {
            label: "Sin datos",
            className: "aq-unknown"
        }
    }

    if (pm25 <= PM25_THRESHOLDS.VERY_GOOD) {
        return {
            label: "Muy buena",
            className: "aq-very-good"
        }
    }

    if (pm25 <= PM25_THRESHOLDS.GOOD) {
        return {
            label: "Buena",
            className: "aq-good"
        }
    }

    if (pm25 <= PM25_THRESHOLDS.MODERATE) {
        return {
            label: "Moderada",
            className: "aq-moderate"
        }
    }

    if (pm25 <= PM25_THRESHOLDS.POOR) {
        return {
            label: "Mala",
            className: "aq-bad"
        }
    }

    return {
        label: "Muy mala",
        className: "aq-very-bad"
    }
}

/**
 * A partir del JSON de la API construye un resumen de la ciudad:
 * - pm2_5 y pm10 (último valor disponible)
 * - fecha/hora de la última medición
 * - etiqueta de calidad y clase CSS
 */
function buildCitySummaryFromApi(city, data) {
    const times = (data.hourly && data.hourly.time) || []
    const pm25Values = (data.hourly && data.hourly.pm2_5) || []
    const pm10Values = (data.hourly && data.hourly.pm10) || []

    if (!times.length || !pm25Values.length) {
        // No hay datos útiles
        return {
            cityId: city.id,
            cityName: city.name,
            country: city.country,
            pm25: null,
            pm10: pm10Values.length ? pm10Values[pm10Values.length - 1] : null,
            lastTime: null,
            qualityLabel: "Sin datos",
            qualityClass: "aq-unknown"
        }
    }

    // Buscamos el último índice cuya fecha sea <= ahora
    const now = new Date()
    let lastIndex = times.length - 1

    for (let i = times.length - 1; i >= 0; i--) {
        const t = new Date(times[i])
        if (!isNaN(t.getTime()) && t <= now) {
            lastIndex = i
            break
        }
    }

    const lastTime = times[lastIndex]
    const lastPm25 = parseFloat(pm25Values[lastIndex])
    const lastPm10 = pm10Values.length ? parseFloat(pm10Values[lastIndex]) : null

    const quality = classifyAirQualityByPm25(lastPm25)

    return {
        cityId: city.id,
        cityName: city.name,
        country: city.country,
        pm25: lastPm25,
        pm10: lastPm10,
        lastTime: lastTime,
        qualityLabel: quality.label,
        qualityClass: quality.className
    }
}

/**
 * Llama a la API, construye el resumen y ejecuta el callback.
 */
function loadCitySummary(city, onSuccess) {
    ApiService.getAirQuality(city.lat, city.lon, {
        hourly: "pm2_5,pm10",
        pastDays: 0,
        forecastDays: 1
    })
    .done(function (data) {
        const summary = buildCitySummaryFromApi(city, data)

        // Guardamos en caché
        summaryCache[city.id] = summary

        if (typeof onSuccess === "function") {
            onSuccess(summary)
        }
    })
    .fail(ApiService.handleApiError)
}

/**
 * Devuelve el resumen de una ciudad usando caché si existe.
 * Si no está en caché, llama a la API y luego cachea.
 */
function getOrLoadCitySummary(city, onSuccess) {
    const cached = summaryCache[city.id]

    if (cached) {
        if (typeof onSuccess === "function") {
            onSuccess(cached)
        }
        return
    }

    // No está en caché → hacemos la llamada real
    loadCitySummary(city, onSuccess)
}

export const ResumenService = {
    loadCitySummary,
    getOrLoadCitySummary,
    buildCitySummaryFromApi,
    classifyAirQualityByPm25
}