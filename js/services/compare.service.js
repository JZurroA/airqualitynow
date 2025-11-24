/**
 * compare.service.js
 * Servicio para calcular y pintar los KPIs de la comparativa
 * Autor: Jabier Zurro Aduriz
 * Asignatura: DWEC
 */

import { ResumenService } from "./resumen.service.js"


// Función para renderizar los KPIs de la comparativa
// Recibe los resultados de la comparativa, el contaminante y el contenedor donde pintar los KPIs
// Cada resultado debe tener la estructura: { city: { name, country }, points: [ { value } ] }
function renderComparisonKpis(results, pollutant, kpiContainer) {
    if (!kpiContainer) return

    kpiContainer.innerHTML = ""

    if (!results || !results.length) {
        kpiContainer.innerHTML = `
            <p class="kpi-empty">
                No hay datos suficientes para calcular el resumen.
            </p>
        `
        return
    }

    results.forEach(({ city, points }) => {
        if (!city || !points || !points.length) {
            return
        }

        const values = points
            .map(p => p.value)
            .filter(v => typeof v === "number" && !isNaN(v))

        if (!values.length) return

        const min = Math.min(...values)
        const max = Math.max(...values)
        const avg = values.reduce((acc, v) => acc + v, 0) / values.length
        const last = values[values.length - 1]

        let qualityLabel = ""
        let qualityClass = ""

        if (pollutant === "pm2_5") {
            const q = ResumenService.classifyAirQualityByPm25(last)
            qualityLabel = q.label
            qualityClass = q.className
        }

        const card = document.createElement("article")
        card.className = "kpi-card"

        card.innerHTML = `
            <h4 class="kpi-city">
                ${city.name}
                <span class="kpi-country">(${city.country})</span>
            </h4>

            <p class="kpi-line">
                <span class="kpi-label">Media:</span>
                <span class="kpi-value">${avg.toFixed(1)} µg/m³</span>
            </p>

            <p class="kpi-line">
                <span class="kpi-label">Máximo:</span>
                <span class="kpi-value">${max.toFixed(1)} µg/m³</span>
            </p>

            <p class="kpi-line">
                <span class="kpi-label">Último dato:</span>
                <span class="kpi-value">${last.toFixed(1)} µg/m³</span>
            </p>

            ${
                pollutant === "pm2_5"
                    ? `
            <p class="kpi-line">
                <span class="kpi-label">Calidad:</span>
                <span class="kpi-value ${qualityClass}">
                    <span class="aq-badge">${qualityLabel}</span>
                </span>
            </p>
            `
                    : ""
            }
        `

        kpiContainer.appendChild(card)
    })

    if (!kpiContainer.children.length) {
        kpiContainer.innerHTML = `
            <p class="kpi-empty">
                No hay datos suficientes para calcular el resumen.
            </p>
        `
    }
}

// Exportar el servicio
export const CompareService = {
    renderComparisonKpis
}