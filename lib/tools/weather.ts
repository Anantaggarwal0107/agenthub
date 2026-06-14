// lib/tools/weather.ts
interface GeocodingResult {
  id: number
  name: string
  latitude: number
  longitude: number
  country: string
}

export async function getWeather(location: string): Promise<string> {
  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`,
      { signal: AbortSignal.timeout(6000) }
    )
    if (!geoRes.ok) return JSON.stringify({ error: 'Geocoding failed.' })
    const geoData = await geoRes.json()
    const places: GeocodingResult[] = geoData.results ?? []
    if (places.length === 0) return JSON.stringify({ error: `Location not found: ${location}` })
    const place = places[0]
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weathercode&temperature_unit=celsius&wind_speed_unit=kmh&timezone=auto`,
      { signal: AbortSignal.timeout(6000) }
    )
    if (!weatherRes.ok) return JSON.stringify({ error: 'Weather fetch failed.' })
    const weather = await weatherRes.json()
    const current = weather.current
    const WMO_CODES: Record<number, string> = {
      0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
      45: 'Fog', 51: 'Light drizzle', 61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
      71: 'Slight snow', 80: 'Slight showers', 81: 'Moderate showers', 95: 'Thunderstorm',
    }
    return JSON.stringify({
      location: `${place.name}, ${place.country}`,
      temperature_celsius: current.temperature_2m,
      humidity_percent: current.relative_humidity_2m,
      wind_speed_kmh: current.wind_speed_10m,
      condition: WMO_CODES[current.weathercode] ?? `Code ${current.weathercode}`,
    })
  } catch (err) {
    return JSON.stringify({ error: String(err) })
  }
}
