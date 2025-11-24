
/**
 * favorites.service.js
 * Servicio para gestionar las ciudades favoritas en la aplicación de calidad del aire
 * Autor: Jabier Zurro Aduriz
 * Fecha: 14/11/2025
 * Asignatura: DWEC
 */
const STORAGE_KEY = "aq_favorites"

/**
 * Carga el array de IDs de favoritos desde localStorage.
 */
function loadIds() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return []
        const arr = JSON.parse(raw)
        if (!Array.isArray(arr)) return []
        return arr
            .map(v => parseInt(v, 10))
            .filter(Number.isFinite)
    } catch (e) {
        console.warn("No se pudieron leer los favoritos:", e)
        return []
    }
}

/**
 * Guarda el array de IDs en localStorage.
 */
function saveIds(ids) {
    const uniqueIds = Array.from(new Set(ids))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(uniqueIds))
}

/**
 * Devuelve la lista de IDs de ciudades favoritas.
 */
function getFavorites() {
    return loadIds()
}

/**
 * Indica si una ciudad está marcada como favorita.
 */
function isFavorite(cityId) {
    const ids = loadIds()
    return ids.includes(cityId)
}

/**
 * Alterna el estado de favorito de una ciudad.
 * Devuelve true si tras la operación queda como favorita, false si se elimina.
 */
function toggleFavorite(cityId) {
    const ids = loadIds()
    const index = ids.indexOf(cityId)
    let nowFav

    if (index >= 0) {
        ids.splice(index, 1)
        nowFav = false
    } else {
        ids.push(cityId)
        nowFav = true
    }

    saveIds(ids)
    return nowFav
}

// Exportar las funciones del servicio
export const Favorites = {
    getFavorites,
    isFavorite,
    toggleFavorite
}