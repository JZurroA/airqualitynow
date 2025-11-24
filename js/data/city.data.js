/**
 * city.data.js
 * Datos estáticos de ciudades para la aplicación de calidad del aire.
 * Autor: Jabier Zurro Aduriz
 * Fecha: 14/11/2025
 * Asignatura: DWEC
 */

import { City } from "../models/city.model.js"

const jsonCities = `
[
    {
        "id": 1,
        "name": "Lisboa",
        "country": "Portugal",
        "lat": 38.7167,
        "lon": -9.1333,
        "population": 545796
    },
    {
        "id": 2,
        "name": "Porto",
        "country": "Portugal",
        "lat": 41.1496,
        "lon": -8.611,
        "population": 231800
    },
    {
        "id": 3,
        "name": "Madrid",
        "country": "España",
        "lat": 40.4168,
        "lon": -3.7038,
        "population": 3527924
    },
    {
        "id": 4,
        "name": "Barcelona",
        "country": "España",
        "lat": 41.3874,
        "lon": 2.1686,
        "population": 1686208
    },
    {
        "id": 5,
        "name": "Paris",
        "country": "Francia",
        "lat": 48.8566,
        "lon": 2.3522,
        "population": 2087577
    },
    {
        "id": 6,
        "name": "Lyon",
        "country": "Francia",
        "lat": 45.764,
        "lon": 4.8357,
        "population": 520774
    },
    {
        "id": 7,
        "name": "Berlin",
        "country": "Alemania",
        "lat": 52.52,
        "lon": 13.405,
        "population": 3897000
    },
    {
        "id": 8,
        "name": "Múnich",
        "country": "Alemania",
        "lat": 48.1351,
        "lon": 11.582,
        "population": 1604384
    },
    {
        "id": 9,
        "name": "Roma",
        "country": "Italia",
        "lat": 41.9028,
        "lon": 12.4964,
        "population": 2857321
    },
    {
        "id": 10,
        "name": "Milán",
        "country": "Italia",
        "lat": 45.4642,
        "lon": 9.19,
        "population": 1369725
    },
    {
        "id": 11,
        "name": "Londres",
        "country": "Reino Unido",
        "lat": 51.5074,
        "lon": -0.1278,
        "population": 9002488
    },
    {
        "id": 12,
        "name": "Manchester",
        "country": "Reino Unido",
        "lat": 53.4808,
        "lon": -2.2426,
        "population": 2833000
    },
    {
        "id": 13,
        "name": "Ámsterdam",
        "country": "Países Bajos",
        "lat": 52.3676,
        "lon": 4.9041,
        "population": 1028603
    },
    {
        "id": 14,
        "name": "Rotterdam",
        "country": "Países Bajos",
        "lat": 51.9244,
        "lon": 4.4777,
        "population": 1026250
    },
    {
        "id": 15,
        "name": "Bruselas",
        "country": "Bélgica",
        "lat": 50.8503,
        "lon": 4.3517,
        "population": 1255795
    },
    {
        "id": 16,
        "name": "Amberes",
        "country": "Bélgica",
        "lat": 51.2194,
        "lon": 4.4025,
        "population": 474000
    },
    {
        "id": 17,
        "name": "Viena",
        "country": "Austria",
        "lat": 48.2082,
        "lon": 16.3738,
        "population": 2005500
    },
    {
        "id": 18,
        "name": "Salzburgo",
        "country": "Austria",
        "lat": 47.8095,
        "lon": 13.055,
        "population": 150000
    },
    {
        "id": 19,
        "name": "Dublín",
        "country": "Irlanda",
        "lat": 53.3498,
        "lon": -6.2603,
        "population": 1299110
    },
    {
        "id": 20,
        "name": "Cork",
        "country": "Irlanda",
        "lat": 51.8985,
        "lon": -8.4756,
        "population": 228134
    },
    {
        "id": 21,
        "name": "Luxemburgo",
        "country": "Luxemburgo",
        "lat": 49.6116,
        "lon": 6.1319,
        "population": 681973
    },
    {
        "id": 22,
        "name": "Copenhague",
        "country": "Dinamarca",
        "lat": 55.6761,
        "lon": 12.5683,
        "population": 667535
    },
    {
        "id": 23,
        "name": "Estocolmo",
        "country": "Suecia",
        "lat": 59.3293,
        "lon": 18.0686,
        "population": 972647
    },
    {
        "id": 24,
        "name": "Oslo",
        "country": "Noruega",
        "lat": 59.9139,
        "lon": 10.7522,
        "population": 1116000
    },
    {
        "id": 25,
        "name": "Helsinki",
        "country": "Finlandia",
        "lat": 60.1699,
        "lon": 24.9384,
        "population": 686595
    },
    {
        "id": 26,
        "name": "Tallin",
        "country": "Estonia",
        "lat": 59.437,
        "lon": 24.7536,
        "population": 461000
    },
    {
        "id": 27,
        "name": "Riga",
        "country": "Letonia",
        "lat": 56.9496,
        "lon": 24.1052,
        "population": 616000
    },
    {
        "id": 28,
        "name": "Vilna",
        "country": "Lituania",
        "lat": 54.6872,
        "lon": 25.2797,
        "population": 576657
    },
    {
        "id": 29,
        "name": "Varsovia",
        "country": "Polonia",
        "lat": 52.2297,
        "lon": 21.0122,
        "population": 1745000
    },
    {
        "id": 30,
        "name": "Praga",
        "country": "Chequia",
        "lat": 50.0755,
        "lon": 14.4378,
        "population": 1357326
    },
    {
        "id": 31,
        "name": "Bratislava",
        "country": "Eslovaquia",
        "lat": 48.1486,
        "lon": 17.1077,
        "population": 479000
    },
    {
        "id": 32,
        "name": "Liubliana",
        "country": "Eslovenia",
        "lat": 46.0569,
        "lon": 14.5058,
        "population": 288000
    },
    {
        "id": 33,
        "name": "Budapest",
        "country": "Hungría",
        "lat": 47.4979,
        "lon": 19.0402,
        "population": 1782240
    },
    {
        "id": 34,
        "name": "Bucarest",
        "country": "Rumanía",
        "lat": 44.4268,
        "lon": 26.1025,
        "population": 2161347
    },
    {
        "id": 35,
        "name": "Sofía",
        "country": "Bulgaria",
        "lat": 42.6977,
        "lon": 23.3219,
        "population": 1269384
    },
    {
        "id": 36,
        "name": "Zagreb",
        "country": "Croacia",
        "lat": 45.815,
        "lon": 15.9819,
        "population": 684000
    },
    {
        "id": 37,
        "name": "Nicosia",
        "country": "Chipre",
        "lat": 35.1856,
        "lon": 33.3823,
        "population": 244779
    },
    {
        "id": 38,
        "name": "La Valeta",
        "country": "Malta",
        "lat": 35.8989,
        "lon": 14.5146,
        "population": 6000
    },
    {
        "id": 39,
        "name": "Atenas",
        "country": "Grecia",
        "lat": 37.9838,
        "lon": 23.7275,
        "population": 5005000
    },
    {
        "id": 40,
        "name": "Reikiavik",
        "country": "Islandia",
        "lat": 64.1466,
        "lon": -21.9426,
        "population": 138772
    },
    {
        "id": 41,
        "name": "Berna",
        "country": "Suiza",
        "lat": 46.948,
        "lon": 7.4474,
        "population": 137000
    },
    {
        "id": 42,
        "name": "Zúrich",
        "country": "Suiza",
        "lat": 47.3769,
        "lon": 8.5417,
        "population": 443037
    },
    {
        "id": 43,
        "name": "Vaduz",
        "country": "Liechtenstein",
        "lat": 47.141,
        "lon": 9.5209,
        "population": 5429
    },
    {
        "id": 44,
        "name": "Valencia",
        "country": "España",
        "lat": 39.4699,
        "lon": -0.3763,
        "population": 844424
    },
    {
        "id": 45,
        "name": "Sevilla",
        "country": "España",
        "lat": 37.3891,
        "lon": -5.9845,
        "population": 687488
    },
    {
        "id": 46,
        "name": "Marsella",
        "country": "Francia",
        "lat": 43.2965,
        "lon": 5.3698,
        "population": 873000
    },
    {
        "id": 47,
        "name": "Toulouse",
        "country": "Francia",
        "lat": 43.6045,
        "lon": 1.4442,
        "population": 502000
    },
    {
        "id": 48,
        "name": "Hamburgo",
        "country": "Alemania",
        "lat": 53.5511,
        "lon": 9.9937,
        "population": 1892000
    },
    {
        "id": 49,
        "name": "Colonia",
        "country": "Alemania",
        "lat": 50.9375,
        "lon": 6.9603,
        "population": 1095520
    },
    {
        "id": 50,
        "name": "Nápoles",
        "country": "Italia",
        "lat": 40.8518,
        "lon": 14.2681,
        "population": 908552
    },
    {
        "id": 51,
        "name": "Turín",
        "country": "Italia",
        "lat": 45.0703,
        "lon": 7.6869,
        "population": 856745
    },
    {
        "id": 52,
        "name": "Birmingham",
        "country": "Reino Unido",
        "lat": 52.4862,
        "lon": -1.8904,
        "population": 2704620
    },
    {
        "id": 53,
        "name": "Glasgow",
        "country": "Reino Unido",
        "lat": 55.8642,
        "lon": -4.2518,
        "population": 1719000
    },
    {
        "id": 54,
        "name": "Coímbra",
        "country": "Portugal",
        "lat": 40.2033,
        "lon": -8.4103,
        "population": 106582
    },
    {
        "id": 55,
        "name": "Bilbao",
        "country": "España",
        "lat": 43.2630,
        "lon": -2.9350,
        "population": 348089
    },
    {
        "id": 56,
        "name": "Málaga",
        "country": "España",
        "lat": 36.7213,
        "lon": -4.4214,
        "population": 591637
    }
]
`

// Todas las ciudades
export const CITIES = JSON.parse(jsonCities).map(
    c => new City(c.id, c.name, c.country, c.lat, c.lon, c.population)
)

/**
 * Lista de IDs de ciudades "destacadas" para mostrar en la tabla inicial.
 */
export const FEATURED_CITY_IDS = [
    1,   // Lisboa
    3,   // Madrid
    5,   // Paris
    7,   // Berlin
    9,   // Roma
    11,  // Londres
    13,  // Ámsterdam
    15,  // Bruselas
    17,  // Viena
    19,  // Dublín
    22,  // Copenhague
    39   // Atenas
]

// Array de ciudades destacadas ya filtrado, listo para usar en el index
export const FEATURED_CITIES = CITIES.filter(city =>
    FEATURED_CITY_IDS.includes(city.id)
)