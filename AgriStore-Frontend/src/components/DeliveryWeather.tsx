import { useEffect, useState } from "react";
import { ChevronDown, CloudSun, MapPin } from "lucide-react";
import { useLanguage } from "../context/Language";

const locationKey = "agristore:delivery-location";
const weatherKey = "agristore:delivery-weather";
const defaultLocation = { city: "Bengaluru", pin: "560001" };
type DeliveryLocation = typeof defaultLocation;
type Weather = {
  city: string;
  temperature: number;
  code: number;
  expires: number;
};

function readSaved<T>(key: string): Partial<T> | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function save<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Keep the current session usable when storage is unavailable.
  }
}

function savedLocation(): DeliveryLocation {
  const saved = readSaved<DeliveryLocation>(locationKey);
  return typeof saved?.city === "string" &&
    saved.city.trim() &&
    typeof saved.pin === "string" &&
    /^[1-9]\d{5}$/.test(saved.pin)
    ? { city: saved.city, pin: saved.pin }
    : defaultLocation;
}

function weatherCondition(code: number) {
  if (code === 0) return "Clear";
  if (code <= 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if (code <= 48) return "Fog";
  if (code >= 95) return "Thunderstorms";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "Snow";
  if (code <= 57) return "Drizzle";
  return "Rain";
}

async function fetchWeather(
  city: string,
  signal: AbortSignal,
): Promise<Weather> {
  const geocoding = new URL("https://geocoding-api.open-meteo.com/v1/search");
  geocoding.search = new URLSearchParams({
    name: city,
    countryCode: "IN",
    count: "1",
  }).toString();
  const geoResponse = await fetch(geocoding, { signal });
  if (!geoResponse.ok) throw new Error("City lookup failed");
  const { results } = (await geoResponse.json()) as {
    results?: { latitude: number; longitude: number }[];
  };
  const coordinates = results?.[0];
  if (
    !coordinates ||
    !Number.isFinite(coordinates.latitude) ||
    !Number.isFinite(coordinates.longitude)
  ) {
    throw new Error("City not found");
  }
  const forecast = new URL("https://api.open-meteo.com/v1/forecast");
  forecast.search = new URLSearchParams({
    latitude: String(coordinates.latitude),
    longitude: String(coordinates.longitude),
    current: "temperature_2m,weather_code",
    forecast_days: "1",
  }).toString();
  const response = await fetch(forecast, { signal });
  if (!response.ok) throw new Error("Weather request failed");
  const { current } = (await response.json()) as {
    current?: { temperature_2m: number; weather_code: number };
  };
  if (
    !current ||
    !Number.isFinite(current.temperature_2m) ||
    !Number.isFinite(current.weather_code)
  ) {
    throw new Error("Weather response incomplete");
  }
  return {
    city,
    temperature: Math.round(current.temperature_2m),
    code: current.weather_code,
    expires: Date.now() + 15 * 60 * 1000,
  };
}

export function DeliveryWeather() {
  const { t } = useLanguage();
  const [location, setLocation] = useState(savedLocation);
  const [draft, setDraft] = useState<DeliveryLocation | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [failedCity, setFailedCity] = useState("");
  const city = location.city;

  useEffect(() => {
    const cached = readSaved<Weather>(weatherKey);
    if (
      cached?.city === city &&
      typeof cached.expires === "number" &&
      cached.expires > Date.now() &&
      typeof cached.temperature === "number" &&
      typeof cached.code === "number"
    ) {
      setWeather({
        city,
        expires: cached.expires,
        temperature: cached.temperature,
        code: cached.code,
      });
      return;
    }
    const controller = new AbortController();
    setWeather(null);
    setFailedCity("");
    fetchWeather(
      city,
      AbortSignal.any([controller.signal, AbortSignal.timeout(10_000)]),
    )
      .then((result) => {
        if (controller.signal.aborted) return;
        save(weatherKey, result);
        setWeather(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailedCity(city);
      });
    return () => controller.abort();
  }, [city]);

  const localWeather = weather?.city === city ? weather : null;
  return (
    <div className="delivery-location">
      <button
        type="button"
        className="delivery-location-trigger"
        aria-expanded={draft !== null}
        onClick={() => setDraft(draft ? null : location)}
      >
        <MapPin size={17} aria-hidden="true" />
        <span>
          <small>{t("Deliver to")}</small>
          <strong>{t(city)}</strong>
        </span>
        <ChevronDown size={12} aria-hidden="true" />
      </button>
      <span className="delivery-weather" role="status">
        <CloudSun size={16} aria-hidden="true" />
        {localWeather ? (
          <>
            <strong>{localWeather.temperature}°C</strong>{" "}
            <span>{t(weatherCondition(localWeather.code))}</span>
          </>
        ) : (
          t(failedCity === city ? "Weather unavailable" : "Loading weather")
        )}
      </span>
      {draft && (
        <form
          className="location-popover"
          aria-label={t("Your delivery location")}
          onKeyDown={(event) => {
            if (event.key === "Escape") setDraft(null);
          }}
          onSubmit={(event) => {
            event.preventDefault();
            const city = draft.city.trim();
            if (!city) return;
            const next = { city, pin: draft.pin };
            save(locationKey, next);
            setLocation(next);
            setDraft(null);
          }}
        >
          <h3>{t("Your delivery location")}</h3>
          <label>
            {t("City")}
            <input
              required
              minLength={2}
              maxLength={60}
              value={draft.city}
              onChange={(event) =>
                setDraft({ ...draft, city: event.target.value })
              }
            />
          </label>
          <label>
            {t("PIN code")}
            <input
              required
              inputMode="numeric"
              maxLength={6}
              pattern="[1-9][0-9]{5}"
              value={draft.pin}
              onChange={(event) =>
                setDraft({ ...draft, pin: event.target.value })
              }
            />
          </label>
          <button className="button green">{t("Update location")}</button>
          <p className="weather-credit">
            {t("City-level weather by")}{" "}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
              Open-Meteo
            </a>
          </p>
        </form>
      )}
    </div>
  );
}
