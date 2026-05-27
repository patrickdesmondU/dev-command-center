export interface WeatherData {
  city: string
  country: string
  temp: number
  feelsLike: number
  humidity: number
  windSpeed: number
  condition: string
  conditionId: number
  icon: string
  units: 'metric' | 'imperial'
}

// Maps OpenWeatherMap condition IDs to emoji
export function weatherEmoji(conditionId: number): string {
  if (conditionId >= 200 && conditionId < 300) return '⛈️'
  if (conditionId >= 300 && conditionId < 400) return '🌦️'
  if (conditionId >= 500 && conditionId < 510) return '🌧️'
  if (conditionId === 511) return '🌨️'
  if (conditionId >= 511 && conditionId < 600) return '🌧️'
  if (conditionId >= 600 && conditionId < 700) return '❄️'
  if (conditionId >= 700 && conditionId < 800) return '🌫️'
  if (conditionId === 800) return '☀️'
  if (conditionId === 801) return '🌤️'
  if (conditionId === 802) return '⛅'
  if (conditionId >= 803) return '☁️'
  return '🌡️'
}

export async function fetchWeather(
  location: string,
  apiKey: string,
  units: 'metric' | 'imperial'
): Promise<WeatherData> {
  const query = encodeURIComponent(location)
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${query}&appid=${apiKey}&units=${units}`

  const res = await fetch(url)
  if (!res.ok) {
    if (res.status === 401) throw new Error('Invalid API key')
    if (res.status === 404) throw new Error(`Location "${location}" not found`)
    throw new Error(`Weather API error: ${res.status}`)
  }

  const d = await res.json()

  return {
    city: d.name,
    country: d.sys.country,
    temp: Math.round(d.main.temp),
    feelsLike: Math.round(d.main.feels_like),
    humidity: d.main.humidity,
    windSpeed: Math.round(d.wind?.speed ?? 0),
    condition: d.weather[0].description,
    conditionId: d.weather[0].id,
    icon: d.weather[0].icon,
    units,
  }
}