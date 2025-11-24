/**
 * visualization.service.js
 * Servicio para cargar datos y construir los gráficos SVG de la calidad del aire.
 * Autor: Jabier Zurro Aduriz
 * Fecha: 14/11/2025
 * Asignatura: DWEC
 */
import { ApiService } from "./api.service.js"
import { Measurement } from "../models/measurement.model.js"
import { Series } from "../models/series.model.js"


/**
 * Carga la serie de un contaminante para una ciudad y un número de días.
 * - pollutant: "pm2_5" o "pm10"
 * - pastDays: 1, 3, 7...
 * onSuccess(points) recibe un array de puntos listos para graficar.
 */
function loadSerieOfCity(city, pollutant, pastDays, onSuccess) {
    const safePastDays = Number.isFinite(pastDays) ? pastDays : 1
    const hourly = pollutant // "pm2_5" o "pm10"

    ApiService.getAirQuality(city.lat, city.lon, {
        pastDays: safePastDays,
        hourly,
        forecastDays: 0
    })
    .done(function (data) {
        if (!data.hourly || !data.hourly.time || !data.hourly[pollutant]) {
            if (typeof onSuccess === "function") {
                onSuccess([])
            }
            return
        }

        const times = data.hourly.time
        const values = data.hourly[pollutant]

        const measurements = times.map((t, i) =>
            new Measurement(t, pollutant, values[i])
        )

        const series = new Series(pollutant, measurements)
        const points = buildDataPointsFromSeries(series)

        if (typeof onSuccess === "function") {
            onSuccess(points)
        }
    })
    .fail(ApiService.handleApiError)
}

/**
 * Carga en paralelo las series históricas de un contaminante para varias ciudades.
 *
 * - cities: lista de objetos ciudad (provenientes de CITIES)
 * - pollutant: contaminante a consultar ("pm2_5" o "pm10")
 * - pastDays: número de días hacia atrás que se quieren cargar (1, 3, 7…)
 * - onSuccess: función que se ejecuta cuando todas las llamadas han terminado
 *
 * El callback onSuccess recibe un array donde cada elemento contiene:
 *   {
 *      city:     ciudad correspondiente,
 *      points:   datos históricos ya formateados
 *   }
 * El resultado mantiene el mismo orden que el array original de cities.
 */
function loadMultipleSeries(cities, pollutant, pastDays, onSuccess) {
    if (!Array.isArray(cities) || cities.length === 0) {
        if (typeof onSuccess === "function") {
            onSuccess([])
        }
        return
    }

    const safePastDays = Number.isFinite(pastDays) ? pastDays : 1
    const hourly = pollutant
    const results = new Array(cities.length)
    let pending = cities.length

    cities.forEach((city, index) => {
        ApiService.getAirQuality(city.lat, city.lon, {
            pastDays: safePastDays,
            hourly,
            forecastDays: 0
        })
        .done(function (data) {
            let points = []

            if (data.hourly && data.hourly.time && data.hourly[pollutant]) {
                const times = data.hourly.time
                const values = data.hourly[pollutant]

                const measurements = times.map((t, i) =>
                    new Measurement(t, pollutant, values[i])
                )

                const series = new Series(pollutant, measurements)
                points = buildDataPointsFromSeries(series)
            }

            results[index] = { city, points }
        })
        .fail(function (err) {
            // Registramos el error, pero devolvemos igualmente una entrada vacía
            ApiService.handleApiError(err)
            results[index] = { city, points: [] }
        })
        .always(function () {
            pending--
            if (pending === 0 && typeof onSuccess === "function") {
                onSuccess(results)
            }
        })
    })
}

/**
 * Convierte una serie en una lista de puntos normalizados:
 * - index: posición en la serie (0,1,2,...)
 * - time: timestamp ISO original
 * - label: timestamp "bonito" para el eje X
 * - value: valor numérico
 */
function buildDataPointsFromSeries(series) {
    return series.measurements.map((measurement, index) => {
        const raw = measurement.time || ""
        const label = raw
            .replace("Z", "")
            .replace("T", " ")
            .slice(0, 16) // YYYY-MM-DD hh:mm

        return {
            index,
            time: measurement.time,
            label,
            value: measurement.value
        }
    })
}

/**
 * Construye el SVG del gráfico (línea + puntos + ejes + ticks).
 * Devuelve un string con el <svg> listo para inyectar.
 */
function buildChartSvg(points, pollutant) {
    if (!points.length) {
        return `
            <p class="chart-empty">
                No hay datos suficientes para mostrar el gráfico.
            </p>
        `
    }

    const width = 800
    const height = 260
    const padding = 40  // margen para ejes y etiquetas

    const values = points.map(p => p.value)
    let minY = Math.min(...values)
    let maxY = Math.max(...values)

    if (minY === maxY) {
        minY = minY - 1
        maxY = maxY + 1
    }

    const minX = 0
    const maxX = points.length - 1 || 1

    const scaleX = (i) =>
        padding +
        ((i - minX) / (maxX - minX || 1)) * (width - 2 * padding)

    const scaleY = (v) =>
        height - padding -
        ((v - minY) / (maxY - minY || 1)) * (height - 2 * padding)

    const polylinePoints = points
        .map(p => `${scaleX(p.index)},${scaleY(p.value)}`)
        .join(" ")

    const yLabel =
        pollutant === "pm10"
            ? "Nivel PM10 (µg/m³)"
            : "Nivel PM2.5 (µg/m³)"

    // === TICKS DEL EJE Y (niveles cardinales) ===
    const yTicksCount = 5
    const yTicks = []
    for (let i = 0; i < yTicksCount; i++) {
        const ratio = i / (yTicksCount - 1) // 0 -> 1
        const v = minY + (maxY - minY) * ratio
        const y = scaleY(v)
        yTicks.push({
            value: v,
            y
        })
    }

    // === TICKS DEL EJE X (horas ordinales) ===
    const maxXTicks = 5
    const tickCountX = Math.min(maxXTicks, points.length)
    const xTickIndexes = []

    if (tickCountX === 1) {
        xTickIndexes.push(0)
    } else {
        const step = (points.length - 1) / (tickCountX - 1)
        for (let i = 0; i < tickCountX; i++) {
            const idx = Math.round(i * step)
            xTickIndexes.push(idx)
        }
    }

    const xTicks = xTickIndexes.map(idx => {
        const p = points[idx]
        const x = scaleX(p.index)
        const timePart = p.label.slice(11) // "hh:mm"
        return {
            x,
            label: timePart
        }
    })

    return `
        <svg viewBox="0 0 ${width} ${height}" class="chart-svg" aria-hidden="true">
            <!-- Eje Y -->
            <line
                x1="${padding}"
                y1="${padding}"
                x2="${padding}"
                y2="${height - padding}"
                stroke="currentColor"
                stroke-width="1"
                opacity="0.8"
            ></line>

            <!-- Eje X -->
            <line
                x1="${padding}"
                y1="${height - padding}"
                x2="${width - padding}"
                y2="${height - padding}"
                stroke="currentColor"
                stroke-width="1"
                opacity="0.8"
            ></line>

            <!-- Ticks y líneas horizontales (eje Y) -->
            ${yTicks.map(tick => `
                <line
                    x1="${padding}"
                    y1="${tick.y}"
                    x2="${width - padding}"
                    y2="${tick.y}"
                    stroke="currentColor"
                    stroke-width="0.5"
                    opacity="0.2"
                ></line>

                <line
                    x1="${padding - 4}"
                    y1="${tick.y}"
                    x2="${padding}"
                    y2="${tick.y}"
                    stroke="currentColor"
                    stroke-width="1"
                    opacity="0.8"
                ></line>

                <text
                    x="${padding - 8}"
                    y="${tick.y + 3}"
                    font-size="10"
                    text-anchor="end"
                >
                    ${tick.value.toFixed(1)}
                </text>
            `).join("")}

            <!-- Ticks y etiquetas (eje X) -->
            ${xTicks.map(tick => `
                <line
                    x1="${tick.x}"
                    y1="${height - padding}"
                    x2="${tick.x}"
                    y2="${height - padding + 4}"
                    stroke="currentColor"
                    stroke-width="1"
                    opacity="0.8"
                ></line>

                <text
                    x="${tick.x}"
                    y="${height - padding + 16}"
                    font-size="10"
                    text-anchor="middle"
                >
                    ${tick.label}
                </text>
            `).join("")}

            <!-- Etiqueta eje Y (rotada) -->
            <text
                x="12"
                y="${height / 2}"
                font-size="11"
                text-anchor="middle"
                transform="rotate(-90 12 ${height / 2})"
            >
                ${yLabel}
            </text>

            <!-- Etiqueta eje X -->
            <text
                x="${width / 2}"
                y="${height - 6}"
                font-size="11"
                text-anchor="middle"
            >
                Tiempo
            </text>

            <!-- Línea de datos -->
            <polyline
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                points="${polylinePoints}"
            ></polyline>

            <!-- Puntos (con data-* para el tooltip) -->
            ${points.map(p => `
                <circle cx="${scaleX(p.index)}"
                        cy="${scaleY(p.value)}"
                        r="2"
                        data-label="${p.label}"
                        data-value="${p.value.toFixed(1)}"
                        data-pollutant="${pollutant}"></circle>
            `).join("")}
        </svg>
    `
}

function buildComparisonChartSvg(results, pollutant) {
    // results: [{ city, points }, ...]
    const allPoints = results.flatMap(r => r.points || [])

    if (!allPoints.length) {
        return `
            <p class="chart-empty">
                No hay datos suficientes para mostrar el gráfico comparativo.
            </p>
        `
    }

    // Usamos la primera serie con datos como referencia para el eje X
    const refSeries = results.find(r => r.points && r.points.length > 0)
    if (!refSeries) {
        return `
            <p class="chart-empty">
                No hay datos suficientes para mostrar el gráfico comparativo.
            </p>
        `
    }

    const refPoints = refSeries.points

    const width = 800
    const height = 260
    const padding = 40

    const values = allPoints.map(p => p.value)
    let minY = Math.min(...values)
    let maxY = Math.max(...values)

    if (minY === maxY) {
        minY = minY - 1
        maxY = maxY + 1
    }

    const minX = 0
    const maxX = refPoints.length - 1 || 1

    const scaleX = (i) =>
        padding +
        ((i - minX) / (maxX - minX || 1)) * (width - 2 * padding)

    const scaleY = (v) =>
        height - padding -
        ((v - minY) / (maxY - minY || 1)) * (height - 2 * padding)

    const yLabel =
        pollutant === "pm10"
            ? "Nivel PM10 (µg/m³)"
            : "Nivel PM2.5 (µg/m³)"

    // Paleta: azul, verde, rojo (y morado por si acaso)
    const palette = ["#2563eb", "#16a34a", "#dc2626", "#7c3aed"]

    // === Ticks eje Y ===
    const yTicksCount = 5
    const yTicks = []
    for (let i = 0; i < yTicksCount; i++) {
        const ratio = i / (yTicksCount - 1)
        const v = minY + (maxY - minY) * ratio
        const y = scaleY(v)
        yTicks.push({ value: v, y })
    }

    // === Ticks eje X (usando refPoints) ===
    const maxXTicks = 5
    const tickCountX = Math.min(maxXTicks, refPoints.length)
    const xTickIndexes = []

    if (tickCountX === 1) {
        xTickIndexes.push(0)
    } else {
        const step = (refPoints.length - 1) / (tickCountX - 1)
        for (let i = 0; i < tickCountX; i++) {
            const idx = Math.round(i * step)
            xTickIndexes.push(idx)
        }
    }

    const xTicks = xTickIndexes.map(idx => {
        const p = refPoints[idx]
        const x = scaleX(p.index)
        const timePart = p.label.slice(11) // "hh:mm"
        return { x, label: timePart }
    })

    // === Series (una por ciudad) ===
    const seriesSvg = results.map((result, idx) => {
        const color = palette[idx % palette.length]
        if (!result.points || !result.points.length) {
            return ""
        }

        const polylinePoints = result.points
            .map(p => `${scaleX(p.index)},${scaleY(p.value)}`)
            .join(" ")

        const circles = result.points.map(p => `
            <circle
                cx="${scaleX(p.index)}"
                cy="${scaleY(p.value)}"
                r="2.2"
                fill="${color}"
                stroke="${color}"
                data-label="${p.label}"
                data-value="${p.value.toFixed(1)}"
                data-pollutant="${pollutant}"
                data-city="${result.city.name}"
            ></circle>
        `).join("")

        return `
            <!-- Serie: ${result.city.name} -->
            <polyline
                fill="none"
                stroke="${color}"
                stroke-width="2"
                points="${polylinePoints}"
                stroke-linejoin="round"
                stroke-linecap="round"
            ></polyline>
            ${circles}
        `
    }).join("")

    // Pequeña leyenda dentro del SVG (opcional, además de la que tienes en HTML)
    const legendItems = results.map((r, idx) => {
        const color = palette[idx % palette.length]
        return `
            <g transform="translate(${padding + idx * 180}, ${padding - 18})">
                <rect width="10" height="10" rx="2" ry="2" fill="${color}"></rect>
                <text x="16" y="9" font-size="10">${r.city.name}</text>
            </g>
        `
    }).join("")

    return `
        <svg viewBox="0 0 ${width} ${height}" class="chart-svg" aria-hidden="true">
            <!-- Eje Y -->
            <line
                x1="${padding}"
                y1="${padding}"
                x2="${padding}"
                y2="${height - padding}"
                stroke="currentColor"
                stroke-width="1"
                opacity="0.8"
            ></line>

            <!-- Eje X -->
            <line
                x1="${padding}"
                y1="${height - padding}"
                x2="${width - padding}"
                y2="${height - padding}"
                stroke="currentColor"
                stroke-width="1"
                opacity="0.8"
            ></line>

            <!-- Ticks y líneas horizontales (eje Y) -->
            ${yTicks.map(tick => `
                <line
                    x1="${padding}"
                    y1="${tick.y}"
                    x2="${width - padding}"
                    y2="${tick.y}"
                    stroke="currentColor"
                    stroke-width="0.5"
                    opacity="0.2"
                ></line>
                <line
                    x1="${padding - 4}"
                    y1="${tick.y}"
                    x2="${padding}"
                    y2="${tick.y}"
                    stroke="currentColor"
                    stroke-width="1"
                    opacity="0.8"
                ></line>
                <text
                    x="${padding - 8}"
                    y="${tick.y + 3}"
                    font-size="10"
                    text-anchor="end"
                >
                    ${tick.value.toFixed(1)}
                </text>
            `).join("")}

            <!-- Ticks y etiquetas (eje X) -->
            ${xTicks.map(tick => `
                <line
                    x1="${tick.x}"
                    y1="${height - padding}"
                    x2="${tick.x}"
                    y2="${height - padding + 4}"
                    stroke="currentColor"
                    stroke-width="1"
                    opacity="0.8"
                ></line>
                <text
                    x="${tick.x}"
                    y="${height - padding + 16}"
                    font-size="10"
                    text-anchor="middle"
                >
                    ${tick.label}
                </text>
            `).join("")}

            <!-- Etiqueta eje Y -->
            <text
                x="12"
                y="${height / 2}"
                font-size="11"
                text-anchor="middle"
                transform="rotate(-90 12 ${height / 2})"
            >
                ${yLabel}
            </text>

            <!-- Etiqueta eje X -->
            <text
                x="${width / 2}"
                y="${height - 6}"
                font-size="11"
                text-anchor="middle"
            >
                Tiempo
            </text>

            <!-- Leyenda interna -->
            ${legendItems}

            <!-- Series -->
            ${seriesSvg}
        </svg>
    `
}

export const VisualizationService = {
    loadSerieOfCity,
    loadMultipleSeries,
    buildDataPointsFromSeries,
    buildChartSvg,
    buildComparisonChartSvg
}