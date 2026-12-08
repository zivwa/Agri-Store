import { homeCopy } from "../data/homeCopy";

export type WeatherLocation = {
  latitude: number;
  longitude: number;
  label: string;
  source: "city" | "pin" | "device";
};
export type ForecastDay = {
  date: string;
  code: number;
  high: number;
  low: number;
  rain: number;
};
export type HomeWeather = {
  location: WeatherLocation;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  precipitation: number;
  windSpeed: number;
  isDay: boolean;
  code: number;
  observedAt: string;
  days: ForecastDay[];
};
export class WeatherLocationEmpty extends Error {}
const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" ? (value as Record<string, unknown>) : {};
const finite = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);
const indianCoordinates = (latitude: unknown, longitude: unknown) =>
  finite(latitude) && finite(longitude) && latitude >= 6 && latitude <= 38 &&
  longitude >= 68 && longitude <= 98;

async function readJSON(url: URL, signal: AbortSignal): Promise<Record<string, unknown>> {
  const response = await fetch(url, {
    signal,
    credentials: "omit",
    referrerPolicy: "no-referrer",
  });
  if (!response.ok) {
    if (response.status === 404) throw new WeatherLocationEmpty(homeCopy.weather.noResults);
    throw new Error(homeCopy.weather.unavailable);
  }
  return record(await response.json());
}

async function searchPin(pin: string, signal: AbortSignal): Promise<WeatherLocation[]> {
  // Open-Meteo currently has no results for many Indian PINs. Use the public
  // post-office point map and never substitute an unrelated city centre.
  const url = new URL("https://livingatlas.esri.in/server1/rest/services/India/All_India_Pincode_Directory/MapServer/0/query");
  url.search = new URLSearchParams({
    where: "pincode=" + pin,
    outFields: "*",
    returnGeometry: "true",
    f: "json",
  }).toString();
  let data: Record<string, unknown> = {};
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      // The map service occasionally returns an ArcGIS query error for a
      // valid PIN. A fresh request can reach a healthy replica.
      url.searchParams.set("_", String(Date.now() + attempt));
      data = await readJSON(url, signal);
      if (!data.error) break;
    } catch (error) {
      if (signal.aborted) throw error;
      if (attempt === 4) throw new Error(homeCopy.weather.locationUnavailable);
    }
  }
  if (data.error) throw new Error(homeCopy.weather.locationUnavailable);
  const rows = Array.isArray(data.features) ? data.features : [];
  const unique = new Map<string, WeatherLocation & { rank: number }>();
  for (const row of rows) {
    const feature = record(row);
    const attributes = record(feature.attributes);
    const geometry = record(feature.geometry);
    if (!indianCoordinates(geometry.y, geometry.x) ||
        Number(attributes.pincode) !== Number(pin) ||
        typeof attributes.officename !== "string") continue;
    const office = attributes.officename.trim();
    const district = typeof attributes.district === "string" ? attributes.district.trim() : "";
    const state = typeof attributes.statename === "string" ? attributes.statename.trim() : "";
    const label = [office, district, state].filter(Boolean).join(", ") + " · PIN " + pin;
    const rank = /^delivery$/i.test(String(attributes.delivery)) ? 0 : 1;
    unique.set(office.toLowerCase() + ":" + geometry.y + ":" + geometry.x, {
      latitude: geometry.y as number,
      longitude: geometry.x as number,
      label,
      source: "pin",
      rank,
    });
  }
  const locations = [...unique.values()]
    .sort((a, b) => a.rank - b.rank || a.label.localeCompare(b.label))
    .map(({ rank: _rank, ...location }) => location);
  if (!locations.length) throw new WeatherLocationEmpty(homeCopy.weather.pinNoResults);
  return locations;
}

async function searchCity(query: string, signal: AbortSignal): Promise<WeatherLocation[]> {
  const url = new URL(
    import.meta.env.VITE_WEATHER_GEOCODING_URL ||
      "https://geocoding-api.open-meteo.com/v1/search",
  );
  url.search = new URLSearchParams({
    name: query,
    count: "20",
    language: "en",
    countryCode: "IN",
  }).toString();
  const data = await readJSON(url, signal);
  const rows = Array.isArray(data.results) ? data.results : [];
  const locations: WeatherLocation[] = [];
  for (const row of rows) {
    const place = record(row);
    if (place.country_code !== "IN" ||
        !indianCoordinates(place.latitude, place.longitude) ||
        typeof place.name !== "string") continue;
    const name = place.name.trim();
    const district = typeof place.admin2 === "string" &&
      place.admin2.toLowerCase() !== name.toLowerCase() ? place.admin2 : "";
    const state = typeof place.admin1 === "string" ? place.admin1 : "";
    locations.push({
      latitude: place.latitude as number,
      longitude: place.longitude as number,
      label: [name, district, state].filter(Boolean).join(", "),
      source: "city",
    });
  }
  const searchedName = query.split(",")[0].trim().toLocaleLowerCase("en-IN");
  const exact = locations.filter((location) =>
    location.label.split(",")[0].toLocaleLowerCase("en-IN") === searchedName,
  );
  const matches = exact.length ? exact : locations;
  if (!matches.length) throw new WeatherLocationEmpty(homeCopy.weather.noResults);
  return matches;
}

export function searchWeatherLocations(query: string, signal: AbortSignal): Promise<WeatherLocation[]> {
  const trimmed = query.trim();
  if (/^\d+$/.test(trimmed)) {
    if (!/^[1-9]\d{5}$/.test(trimmed))
      throw new WeatherLocationEmpty(homeCopy.weather.invalidPin);
    return searchPin(trimmed, signal);
  }
  if (trimmed.length < 2) throw new WeatherLocationEmpty(homeCopy.weather.noResults);
  return searchCity(trimmed, signal);
}

export async function fetchHomeWeather(
  location: WeatherLocation,
  signal: AbortSignal,
): Promise<HomeWeather> {
  const url = new URL(
    import.meta.env.VITE_WEATHER_FORECAST_URL ||
      "https://api.open-meteo.com/v1/forecast",
  );
  url.search = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,wind_speed_10m,is_day,weather_code",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    forecast_days: "5",
    timezone: "Asia/Kolkata",
  }).toString();
  const data = await readJSON(url, signal);
  const current = record(data.current);
  const currentValues = [current.temperature_2m, current.apparent_temperature,
    current.relative_humidity_2m, current.precipitation,
    current.wind_speed_10m, current.weather_code];
  if (!currentValues.every(finite) ||
      (current.is_day !== 0 && current.is_day !== 1) ||
      typeof current.time !== "string" ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(current.time) ||
      data.timezone !== "Asia/Kolkata")
    throw new Error(homeCopy.weather.unavailable);
  const daily = record(data.daily);
  if (!Array.isArray(daily.time) || daily.time.length !== 5)
    throw new Error(homeCopy.weather.forecastMissing);
  const days: ForecastDay[] = daily.time.map((date: unknown, i: number) => {
    const values = [
      Array.isArray(daily.weather_code) ? daily.weather_code[i] : null,
      Array.isArray(daily.temperature_2m_max) ? daily.temperature_2m_max[i] : null,
      Array.isArray(daily.temperature_2m_min) ? daily.temperature_2m_min[i] : null,
      Array.isArray(daily.precipitation_probability_max) ? daily.precipitation_probability_max[i] : null,
    ];
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !values.every(finite) || values[3] < 0 || values[3] > 100 || values[1] < values[2])
      throw new Error(homeCopy.weather.forecastMissing);
    return { date, code: values[0], high: values[1], low: values[2], rain: values[3] };
  });
  return {
    location,
    temperature: current.temperature_2m as number,
    apparentTemperature: current.apparent_temperature as number,
    humidity: current.relative_humidity_2m as number,
    precipitation: current.precipitation as number,
    windSpeed: current.wind_speed_10m as number,
    isDay: current.is_day === 1,
    code: current.weather_code as number,
    observedAt: current.time,
    days,
  };
}

export function describeWeather(code: number, isDay = true): {
  condition: string;
  icon: "sun" | "moon" | "cloud" | "rain" | "snow" | "storm" | "fog";
} {
  if (code === 0) return { condition: isDay ? "Clear sky" : "Clear night", icon: isDay ? "sun" : "moon" };
  if (code === 1) return { condition: "Mainly clear", icon: isDay ? "sun" : "moon" };
  if (code === 2) return { condition: "Partly cloudy", icon: "cloud" };
  if (code === 3) return { condition: "Overcast", icon: "cloud" };
  if ([45, 48].includes(code)) return { condition: "Fog", icon: "fog" };
  if ([51, 53, 55, 56, 57].includes(code)) return { condition: "Drizzle", icon: "rain" };
  if ([61, 63, 65, 66, 67].includes(code)) return { condition: "Rain", icon: "rain" };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { condition: "Snow", icon: "snow" };
  if ([80, 81, 82].includes(code)) return { condition: "Rain showers", icon: "rain" };
  if ([95, 96, 99].includes(code)) return { condition: "Thunderstorm", icon: "storm" };
  return { condition: "Weather update", icon: "cloud" };
}
export function farmingOutlook(days: ForecastDay[]): string {
  if (days.some((d) => [95, 96, 99].includes(d.code)))
    return "Thunderstorms are forecast. Plan field work around local weather alerts.";
  if (days.some((d) => d.rain >= 60))
    return "Rain is possible in the next few days. Check the forecast before planning irrigation or field applications.";
  if (days.some((d) => d.high >= 35))
    return "Hot weather is forecast. Check soil moisture and plan field work for cooler hours.";
  return "Review soil moisture and the daily forecast as you plan field work this week.";
}
