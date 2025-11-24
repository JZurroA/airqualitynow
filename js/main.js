/**
 * main.js
 * Orquestor principal y punto único de entrada de la aplicación
 * Autor: Jabier Zurro Aduriz
 * Fecha: 14/11/2025
 * Asignatura: DWEC
 */

import { CITIES, FEATURED_CITIES } from "./data/city.data.js"
import { ResumenService } from "./services/resumen.service.js"
import { CITY_IMAGES } from "./data/city.images.js"
import { VisualizationService } from "./services/visualization.service.js"
import { Favorites } from "./services/favorites.service.js"
import { ChartTooltipService } from "./services/chart-tooltip.service.js"
import { CompareService } from "./services/compare.service.js"



window.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page

    // =============================================
    // LÓGICA PARA LA PÁGINA INDEX
    // =============================================
    if (page === "index") {
        const mainEl = document.querySelector("main")
        const tbody = document.getElementById("citiesTableBody")
        const loadingBar = document.getElementById("loadingBar")
        const minLoadTime = 1500
        const startTime = Date.now()

        let pendingRequests = FEATURED_CITIES.length

        // ====== CREAR TARJETA DE FAVORITAS (dinámicamente) ======
        let favTableBody = null

        if (mainEl) {
            const favSection = document.createElement("section")
            favSection.id = "favoritesCard"
            favSection.className = "favorites-card"
            favSection.innerHTML = `
                <h3 class="favorites-title">Ciudades favoritas</h3>
                <table class="favorites-table">
                    <thead>
                        <tr>
                            <th>Ciudad</th>
                            <th>País</th>
                            <th>Calidad del aire</th>
                            <th aria-label="Ver detalle"></th>
                        </tr>
                    </thead>
                    <tbody id="favoritesTableBody"></tbody>
                </table>
            `
            mainEl.insertBefore(favSection, mainEl.firstChild)
            favTableBody = favSection.querySelector("#favoritesTableBody")
        }

        // Función para renderizar las favoritas
        // desde localStorage cada vez que se añade o quita una favorita
        function renderFavorites() {
            if (!favTableBody) return

            const favoriteIds = Favorites.getFavorites()
            favTableBody.innerHTML = ""

            if (!favoriteIds.length) {
                favTableBody.innerHTML = `
                    <tr>
                        <td colspan="4" class="favorites-empty">
                            Todavía no has marcado ninguna ciudad como favorita.
                        </td>
                    </tr>
                `
                return
            }

            const favCities = CITIES.filter(c => favoriteIds.includes(c.id))

            favCities.forEach(city => {
                const tr = document.createElement("tr")

                tr.innerHTML = `
                    <td>${city.name}</td>
                    <td>${city.country}</td>
                    <td class="aq-cell">Cargando...</td>
                    <td>
                        <button class="btn-detalle btn-detalle--small" data-city-id="${city.id}">
                            Ver detalle
                        </button>
                    </td>
                `

                favTableBody.appendChild(tr)

                const qualityCell = tr.querySelector(".aq-cell")

                ResumenService.getOrLoadCitySummary(city, function (summary) {
                    qualityCell.innerHTML = `
                        <span class="aq-badge">
                            ${summary.qualityLabel} (PM2.5: ${summary.pm25?.toFixed(1) ?? "N/D"})
                        </span>
                    `
                    qualityCell.classList.add(summary.qualityClass)
                })
            })
        }

        // ====== CARGA INICIAL: solo FEATURED_CITIES ======
        // Se cargan las ciudades destacadas en la tabla principal
        FEATURED_CITIES.forEach(city => {
            const tr = document.createElement("tr")
            tr.dataset.cityId = city.id

            tr.innerHTML = `
                <td>${city.name}</td>
                <td>${city.country}</td>
                <td class="aq-cell">Cargando...</td>
                <td>
                    <button class="btn-detalle" data-city-id="${city.id}">
                        Ver detalle
                    </button>
                </td>
            `

            tbody.appendChild(tr)

            const qualityCell = tr.querySelector(".aq-cell")

            ResumenService.getOrLoadCitySummary(city, function (summary) {
                qualityCell.innerHTML = `
                    <span class="aq-badge">
                        ${summary.qualityLabel} (PM2.5: ${summary.pm25?.toFixed(1) ?? "N/D"})
                    </span>
                `
                qualityCell.classList.add(summary.qualityClass)

                pendingRequests--
                if (pendingRequests === 0 && loadingBar) {
                    const elapsed = Date.now() - startTime
                    const waitTime = Math.max(0, minLoadTime - elapsed)

                    setTimeout(() => {
                        loadingBar.classList.add("hidden")
                        document.getElementById("citiesTable")
                            .classList.remove("table-hidden")
                    }, waitTime)
                }
            })
        })

        // ====== BUSCADOR ======
        // Filtra la tabla de ciudades según el texto introducido
        // y muestra el resto de ciudades si el campo no está vacío
        const searchInput = document.getElementById("searchInput")

        function renderTableRows(citiesToRender) {
            tbody.innerHTML = ""

            citiesToRender.forEach(city => {
                const tr = document.createElement("tr")
                tr.dataset.cityId = city.id

                tr.innerHTML = `
                    <td>${city.name}</td>
                    <td>${city.country}</td>
                    <td class="aq-cell">Cargando...</td>
                    <td>
                        <button class="btn-detalle" data-city-id="${city.id}">
                            Ver detalle
                        </button>
                    </td>
                `

                tbody.appendChild(tr)

                const qualityCell = tr.querySelector(".aq-cell")

                ResumenService.getOrLoadCitySummary(city, function (summary) {
                    qualityCell.innerHTML = `
                        <span class="aq-badge">
                            ${summary.qualityLabel} (PM2.5: ${summary.pm25?.toFixed(1) ?? "N/D"})
                        </span>
                    `
                    qualityCell.classList.add(summary.qualityClass)
                })
            })
        }

        if (searchInput) {
            searchInput.addEventListener("input", function () {
                const filter = this.value.toLowerCase().trim()

                if (filter === "") {
                    renderTableRows(FEATURED_CITIES)
                    return
                }

                const filtered = CITIES.filter(city =>
                    city.name.toLowerCase().includes(filter) ||
                    city.country.toLowerCase().includes(filter)
                )

                renderTableRows(filtered)
            })
        }

        // ====== NAVEGACIÓN A DETALLE (tabla principal y favoritos) ======
        // Desde aquí se redirige a la página de detalle de la ciudad
        // Para ello se usa el parámetro "id" en la URL
        document.addEventListener("click", (event) => {
            if (event.target.matches(".btn-detalle")) {
                const id = event.target.dataset.cityId
                window.location.href = `./html/city.html?id=${id}`
            }
        })

        // Render inicial de favoritas
        renderFavorites()
    }

    // =============================================
    // LÓGICA PARA LA PÁGINA DE DETALLE DE CIUDAD
    // =============================================
    if (page === "city") {
        const params = new URLSearchParams(window.location.search)
        const idParam = params.get("id")
        const cityId = parseInt(idParam, 10)

        // Referencias a elementos del DOM
        const cityNameEl = document.getElementById("cityName")
        const cityCountryEl = document.getElementById("cityCountry")
        const cityPopulationEl = document.getElementById("cityPopulation")
        const qualityWrapperEl = document.getElementById("cityQualityWrapper")
        const qualityLabelEl = document.getElementById("cityQualityLabel")
        const pm25El = document.getElementById("cityPm25")
        const pm10El = document.getElementById("cityPm10")
        const lastUpdateEl = document.getElementById("cityLastUpdate")
        const btnBack = document.getElementById("btnBack")
        const favButton = document.getElementById("favButton")
        const cityImageEl = document.getElementById("cityImage")

        // Elementos del gráfico
        const pollutantSelect = document.getElementById("pollutantSelect")
        const daysSelect = document.getElementById("daysSelect")
        const chartContainer = document.getElementById("chartContainer")
        const btnCompare = document.getElementById("btnCompare")

        // Localizar la ciudad
        const city = CITIES.find(c => c.id === cityId)

        if (!city) {
            window.location.href = "../index.html"
            return
        }

        // Datos básicos
        if (cityNameEl) {
            cityNameEl.textContent = city.name
        }
        if (cityCountryEl) {
            cityCountryEl.textContent = city.country
        }
        if (cityPopulationEl) {
            cityPopulationEl.textContent = city.population.toLocaleString("es-ES")
        }

        // Imagen de la ciudad
        if (cityImageEl) {
            const imgFile = CITY_IMAGES[city.name]
            if (imgFile) {
                cityImageEl.src = `../img/${imgFile}`
            }
            cityImageEl.alt = `Vista de ${city.name}`
        }

        // Resumen calidad del aire
        ResumenService.getOrLoadCitySummary(city, function (summary) {
            if (qualityWrapperEl) {
                qualityWrapperEl.className = summary.qualityClass || "aq-unknown"
            }

            if (qualityLabelEl) {
                qualityLabelEl.textContent = summary.qualityLabel || "Sin datos"
            }

            if (pm25El) {
                pm25El.textContent =
                    summary.pm25 != null ? summary.pm25.toFixed(1) : "N/D"
            }

            if (pm10El) {
                pm10El.textContent =
                    summary.pm10 != null ? summary.pm10.toFixed(1) : "N/D"
            }

            if (lastUpdateEl) {
                if (summary.lastTime) {
                    const date = new Date(summary.lastTime)
                    lastUpdateEl.textContent = date.toLocaleString("es-ES")
                } else {
                    lastUpdateEl.textContent = "Sin datos"
                }
            }
        })

        // Botón VOLVER
        if (btnBack) {
            btnBack.addEventListener("click", () => {
                window.location.href = "../index.html"
            })
        }

        // Botón de FAVORITOS (con localStorage)
        if (favButton) {
            const applyFavState = (isActive) => {
                if (isActive) {
                    favButton.classList.add("city-fav-btn--active")
                    favButton.textContent = "♥"
                    favButton.setAttribute("aria-pressed", "true")
                } else {
                    favButton.classList.remove("city-fav-btn--active")
                    favButton.textContent = "♡"
                    favButton.setAttribute("aria-pressed", "false")
                }
            }

            const initialFav = Favorites.isFavorite(city.id)
            applyFavState(initialFav)

            favButton.addEventListener("click", () => {
                const nowFav = Favorites.toggleFavorite(city.id)
                applyFavState(nowFav)
            })
        }

        if (btnCompare) {
            btnCompare.addEventListener("click", () => {
                window.location.href = `./comparison.html?city1=${city.id}`
            })
        }

        // ==== GRÁFICO HISTÓRICO ====
        // Función para renderizar el gráfico de los históricos de cada ciudad
        function renderChart(points, pollutant) {
            if (!chartContainer) return
            const svgOrMessage = VisualizationService.buildChartSvg(points, pollutant)
            chartContainer.innerHTML = svgOrMessage
        }

        // Carga y dibuja el gráfico según los controles seleccionados
        function loadAndDrawChart() {
            if (!pollutantSelect || !daysSelect || !chartContainer) return

            const pollutant = pollutantSelect.value || "pm2_5"
            const pastDays = parseInt(daysSelect.value || "3", 10)

            chartContainer.innerHTML = `<p class="chart-loading">Cargando datos del gráfico…</p>`

            VisualizationService.loadSerieOfCity(
                city,
                pollutant,
                pastDays,
                (points) => {
                    renderChart(points, pollutant)
                }
            )
        }

        // Eventos para recargar el gráfico al cambiar los selects
        if (pollutantSelect && daysSelect && chartContainer) {
            pollutantSelect.addEventListener("change", loadAndDrawChart)
            daysSelect.addEventListener("change", loadAndDrawChart)
            loadAndDrawChart()
        }

        // Tooltip genérico en el gráfico de detalle
        if (chartContainer) {
            ChartTooltipService.attachChartTooltip(chartContainer)
        }
    }

    // =============================================
    // LÓGICA PARA LA PÁGINA DE COMPARAR HISTORICOS DE CIUDADES
    // =============================================

    if (page === "compare") {
        const params = new URLSearchParams(window.location.search)
        const initialCityId = parseInt(params.get("city1") || "", 10)

        const btnBack         = document.getElementById("btnBack")
        const citySelect1     = document.getElementById("cityCompare1")
        const citySelect2     = document.getElementById("cityCompare2")
        const citySelect3     = document.getElementById("cityCompare3")
        const pollutantSelect = document.getElementById("pollutantCompare")
        const daysSelect      = document.getElementById("daysCompare")
        const btnCompareRun   = document.getElementById("btnCompareRun")
        const chartContainer  = document.getElementById("compareChartContainer")
        const kpiContainer    = document.getElementById("compareKpiContainer")

        if (btnBack) {
            btnBack.addEventListener("click", () => {
                window.location.href = "../index.html"
            })
        }

        if (!chartContainer) return

        // Tooltip genérico en la comparativa
            // Tooltip genérico en la comparativa
            ChartTooltipService.attachChartTooltip(chartContainer)


        // Rellena un <select> de ciudades
        function populateCitySelect(select, selectedId) {
            if (!select) return

            // Opción "vacía"
            const emptyOpt = document.createElement("option")
            emptyOpt.value = ""
            emptyOpt.textContent = "— Sin ciudad —"
            select.appendChild(emptyOpt)

            CITIES.forEach(city => {
                const opt = document.createElement("option")
                opt.value = city.id
                opt.textContent = `${city.name} (${city.country})`
                if (selectedId && selectedId === city.id) {
                    opt.selected = true
                }
                select.appendChild(opt)
            })
        }

        // Poblamos los tres selects
        populateCitySelect(
            citySelect1,
            !isNaN(initialCityId) ? initialCityId : (FEATURED_CITIES[0]?.id)
        )
        populateCitySelect(citySelect2, FEATURED_CITIES[1]?.id)
        populateCitySelect(citySelect3, FEATURED_CITIES[2]?.id)

        // Devuelve las ciudades elegidas en los tres selects
        function getSelectedCities() {
            const ids = [citySelect1, citySelect2, citySelect3]
                .map(sel => sel && sel.value ? parseInt(sel.value, 10) : NaN)
                .filter(id => !isNaN(id))

            return ids
                .map(id => CITIES.find(c => c.id === id))
                .filter(Boolean)
        }

        // Pinta (o repinta) la comparativa
        function updateComparison() {
            const cities = getSelectedCities()

            if (!cities.length) {
                chartContainer.innerHTML = `
                    <p class="chart-empty">
                        Selecciona al menos una ciudad para comparar.
                    </p>
                `
                if (kpiContainer) {
                    kpiContainer.innerHTML = ""
                }
                return
            }

            const pollutant = (pollutantSelect && pollutantSelect.value) || "pm2_5"
            const pastDays  = parseInt((daysSelect && daysSelect.value) || "3", 10)

            chartContainer.innerHTML = `
                <p class="chart-loading">
                    Cargando datos comparativos…
                </p>
            `
            if (kpiContainer) {
                kpiContainer.innerHTML = ""
            }

            VisualizationService.loadMultipleSeries(
                cities,
                pollutant,
                pastDays,
                (results) => {
                    const svg = VisualizationService.buildComparisonChartSvg(results, pollutant)
                    chartContainer.innerHTML = svg

                    // Actualizar KPIs mediante el servicio
                    CompareService.renderComparisonKpis(results, pollutant, kpiContainer)
                }
            )
        }

        // Botón "Actualizar gráfica"
        if (btnCompareRun) {
            btnCompareRun.addEventListener("click", updateComparison)
        }

        // Primera carga al entrar en la página
        updateComparison()
    }
})