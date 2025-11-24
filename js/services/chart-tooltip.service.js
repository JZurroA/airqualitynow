/**
 * chart-tooltip.service.js
 * Servicio para manejar el tooltip de los gráficos SVG.
 * Autor: Jabier Zurro Aduriz
 * Fecha: 14/11/2025
 * Asignatura: DWEC
 */

/**
 * Garantiza que exista un elemento tooltip dentro del contenedor.
 * Si se ha borrado al hacer container.innerHTML = ..., lo vuelve a crear.
 */
function ensureChartTooltip(container) {
    if (!container) {
        return null
    }

    // Buscamos un tooltip existente dentro del contenedor
    let tooltip = container.querySelector(".chart-tooltip")

    // Si no existe, lo creamos y lo añadimos
    if (!tooltip) {
        tooltip = document.createElement("div")
        tooltip.className = "chart-tooltip"
        tooltip.style.display = "none"
        container.appendChild(tooltip)
    }

    return tooltip
}

/**
 * Muestra el tooltip para un círculo concreto del SVG.
 */
function showTooltipForCircle(container, circle, event) {
    const tooltipEl = ensureChartTooltip(container)
    if (!tooltipEl) {
        return
    }

    const label = circle.getAttribute("data-label") || ""
    const value = circle.getAttribute("data-value") || ""
    const pollutant = circle.getAttribute("data-pollutant") || ""
    const cityName = circle.getAttribute("data-city") || ""
    const pollutantLabel = pollutant === "pm10" ? "PM10" : "PM2.5"

    tooltipEl.innerHTML = `
        <div class="chart-tooltip-line">${label}</div>
        ${
            cityName
                ? `<div class="chart-tooltip-line"><strong>${cityName}</strong></div>`
                : ""
        }
        <div class="chart-tooltip-line">
            <strong>${pollutantLabel}:</strong> ${value} µg/m³
        </div>
    `

    const containerRect = container.getBoundingClientRect()
    let x = event.clientX - containerRect.left
    let y = event.clientY - containerRect.top

    // Pequeño offset respecto al cursor
    x += 12
    y -= 12

    const maxX = containerRect.width - 10
    const maxY = containerRect.height - 10
    if (x > maxX) x = maxX
    if (y > maxY) y = maxY
    if (x < 0) x = 0
    if (y < 0) y = 0

    tooltipEl.style.left = `${x}px`
    tooltipEl.style.top = `${y}px`
    tooltipEl.style.display = "block"
}

/**
 * Oculta el tooltip asociado a un contenedor, si existe.
 */
function hideChartTooltip(container) {
    const tooltip = container.querySelector(".chart-tooltip")
    if (tooltip) {
        tooltip.style.display = "none"
    }
}

/**
 * Añade comportamiento de tooltip a un contenedor de gráfico
 * (sirve tanto para city.html como para comparison.html).
 */
function attachChartTooltip(container) {
    if (!container) {
        return
    }

    container.addEventListener("pointermove", (event) => {
        const circle = event.target.closest("circle[data-label]")
        if (!circle) {
            hideChartTooltip(container)
            return
        }

        showTooltipForCircle(container, circle, event)
    })

    container.addEventListener("pointerleave", () => {
        hideChartTooltip(container)
    })
}

// ===== Export público del servicio =====

export const ChartTooltipService = {
    attachChartTooltip
}