import { useEffect, useRef, useState } from "react";
import {
  Sun,
  Moon,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  ChevronDown,
  MapPin,
  LocateFixed,
  X,
  RefreshCw,
  Sprout,
  Droplets,
  Wind,
  Thermometer,
} from "lucide-react";
import { useHomeWeather } from "../../hooks/useHomeWeather";
import { describeWeather, farmingOutlook } from "../../services/weather";
import { homeCopy } from "../../data/homeCopy";
import { localize, useLanguage } from "../../i18n/LanguageContext";
const icons = {
  sun: Sun,
  moon: Moon,
  cloud: Cloud,
  rain: CloudRain,
  snow: CloudSnow,
  storm: CloudLightning,
  fog: CloudFog,
};
export default function WeatherWidget() {
  const { t, language } = useLanguage();
  const weather = useHomeWeather();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [geoMessage, setGeoMessage] = useState("");
  const [locating, setLocating] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const geoVersion = useRef(0);
  const copy = localize(homeCopy.weather, t);
  useEffect(
    () => () => {
      ++geoVersion.current;
    },
    [],
  );
  useEffect(() => {
    if (!open) return;
    const dismiss = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);
  const current = weather.data
    ? describeWeather(weather.data.code, weather.data.isDay)
    : { condition: copy.choose, icon: "sun" as const };
  const Icon = icons[current.icon];
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };
  const choose = () => {
    ++geoVersion.current;
    setLocating(false);
    setGeoMessage("");
    weather.choose(query.trim());
  };
  const locate = () => {
    if (!navigator.geolocation) {
      setGeoMessage(copy.missingGeo);
      return;
    }
    const version = ++geoVersion.current;
    setLocating(true);
    setGeoMessage("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (version !== geoVersion.current) return;
        setLocating(false);
        weather.locate({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          label: "Current location (within " + Math.round(position.coords.accuracy) + " m)",
          source: "device",
        });
      },
      () => {
        if (version === geoVersion.current) {
          setLocating(false);
          setGeoMessage(copy.deniedGeo);
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
    );
  };
  return (
    <div
      className="home-weather"
      ref={root}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          setOpen(false);
      }}
    >
      <button
        ref={trigger}
        className="home-weather-trigger"
        aria-label={weather.data?.location.label ? `Weather for ${weather.data.location.label}` : "Weather for Bengaluru"}
        aria-expanded={open}
        aria-controls="home-weather-panel"
        onClick={() => setOpen(!open)}
      >
        <span className="home-weather-icon">
          <Icon size={24} aria-hidden="true" />
        </span>
        <span className="home-weather-summary">
          <span className="home-weather-title">{copy.title}</span>
          <strong>
            {weather.status === "loading" ? (
              <span
                className="home-wire-skeleton home-weather-inline-skeleton"
                aria-label={copy.loading}
              />
            ) : weather.data ? (
              <>
                {Math.round(weather.data.temperature)}°
                <span className="home-weather-condition">
                  {" "}
                  · {t(current.condition)}
                </span>
              </>
            ) : weather.status === "error" ? (
              t("Weather unavailable")
            ) : (
              copy.choose
            )}
          </strong>
          <small>
            {weather.data?.location.label || t("Your farm, your forecast")}
          </small>
        </span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      {open && (
        <section
          id="home-weather-panel"
          className="home-weather-panel"
          aria-labelledby="home-weather-heading"
        >
          <div className="home-weather-panel-heading">
            <div>
              <h2 id="home-weather-heading">{copy.title}</h2>
              <p>{weather.data?.location.label || copy.empty}</p>
            </div>
            <button
              type="button"
              className="home-wire-icon-button"
              aria-label={copy.close}
              onClick={close}
            >
              <X size={20} />
            </button>
          </div>
          <form
            className="home-weather-location"
            onSubmit={(e) => {
              e.preventDefault();
              choose();
            }}
          >
            <label htmlFor="home-weather-query">
              <MapPin size={15} aria-hidden="true" />
              {copy.location}
            </label>
            <div>
              <input
                id="home-weather-query"
                required
                minLength={3}
                maxLength={80}
                placeholder={copy.placeholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="submit" className="home-wire-button">
                {copy.save}
              </button>
            </div>
          </form>
          <button
            type="button"
            className="home-weather-locate"
            disabled={locating}
            onClick={locate}
          >
            <LocateFixed size={15} aria-hidden="true" />
            {locating ? copy.locating : copy.current}
          </button>
          <p className="home-weather-privacy">{copy.privacy}</p>
          {geoMessage && (
            <p className="home-wire-state-error" role="alert">
              {geoMessage}
            </p>
          )}
          {weather.status === "choosing" && weather.choices && (
            <div className="home-weather-choices" role="status">
              <h3>{copy.selectLocation}</h3>
              <p>{copy.selectHint}</p>
              <div className="home-weather-choice-list">
                {weather.choices.map((location) => (
                  <button
                    type="button"
                    key={location.label + location.latitude + location.longitude}
                    onClick={() => weather.locate(location)}
                  >
                    <MapPin size={15} aria-hidden="true" />
                    <span>{location.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {weather.status === "loading" && (
            <div
              className="home-forecast-loading"
              aria-busy="true"
              role="status"
              aria-label={copy.loading}
            >
              {Array.from({ length: 5 }, (_, i) => (
                <div key={i} className="home-wire-skeleton" />
              ))}
              <span className="sr-only">{copy.loading}</span>
            </div>
          )}
          {(weather.status === "error" || weather.status === "empty") && (
            <div
              className="home-weather-state"
              role={weather.status === "error" ? "alert" : "status"}
            >
              <p>{t(weather.message || "Weather unavailable")}</p>
              <button className="home-weather-locate" onClick={weather.retry}>
                <RefreshCw size={15} />
                {copy.retry}
              </button>
            </div>
          )}
          {weather.status === "idle" && (
            <p className="home-weather-state" role="status">
              {copy.empty}
            </p>
          )}
          {weather.data && (
            <>
              <div className="home-weather-current">
                <div className="home-weather-current-main">
                  <Icon size={30} aria-hidden="true" />
                  <div>
                    <strong>{Math.round(weather.data.temperature)}°C</strong>
                    <span>{t(current.condition)}</span>
                  </div>
                </div>
                <dl>
                  <div><Thermometer size={15} aria-hidden="true" /><dt>{t("Feels like")}</dt><dd>{Math.round(weather.data.apparentTemperature)}°C</dd></div>
                  <div><Droplets size={15} aria-hidden="true" /><dt>{t("Humidity")}</dt><dd>{Math.round(weather.data.humidity)}%</dd></div>
                  <div><CloudRain size={15} aria-hidden="true" /><dt>{t("Rain now")}</dt><dd>{weather.data.precipitation} mm</dd></div>
                  <div><Wind size={15} aria-hidden="true" /><dt>{t("Wind")}</dt><dd>{Math.round(weather.data.windSpeed)} km/h</dd></div>
                </dl>
              </div>
              <div className="home-forecast-heading">
                <h3>{copy.forecast}</h3>
                <button
                  className="home-wire-icon-button"
                  aria-label={copy.refresh}
                  onClick={weather.retry}
                >
                  <RefreshCw size={16} />
                </button>
              </div>
              <ol className="home-forecast-days">
                {weather.data.days.map((day) => {
                  const condition = describeWeather(day.code);
                  const DayIcon = icons[condition.icon];
                  return (
                    <li key={day.date}>
                      <time dateTime={day.date}>
                        {new Intl.DateTimeFormat(language === "hi" ? "hi-IN" : "en-IN", {
                          weekday: "short",
                          timeZone: "Asia/Kolkata",
                        }).format(new Date(day.date + "T12:00:00+05:30"))}
                      </time>
                      <DayIcon
                        size={23}
                        role="img"
                        aria-label={t(condition.condition)}
                      />
                      <strong>
                        {Math.round(day.high)}°{" "}
                        <span>{Math.round(day.low)}°</span>
                      </strong>
                      <small aria-label={copy.rain + ": " + day.rain + "%"}>
                        <CloudRain size={12} aria-hidden="true" />
                        {day.rain}%
                      </small>
                    </li>
                  );
                })}
              </ol>
              <div className="home-weather-advisory">
                <Sprout size={19} aria-hidden="true" />
                <div>
                  <h3>{copy.advisory}</h3>
                  <p>{t(farmingOutlook(weather.data.days))}</p>
                </div>
              </div>
              <p className="home-weather-guidance">{copy.guidance}</p>
              <p className="home-weather-updated">
                {t("Model time")}: {weather.data.observedAt.replace("T", " ")} IST · {copy.modelNote}
              </p>
            </>
          )}
          <a
            className="home-weather-attribution"
            href="https://open-meteo.com/"
            target="_blank"
            rel="noreferrer"
          >
            {copy.source} ↗
          </a>
          {weather.data?.location.source === "pin" && (
            <a
              className="home-weather-attribution"
              href="https://livingatlas.esri.in/server1/rest/services/India/All_India_Pincode_Directory/MapServer/0"
              target="_blank"
              rel="noreferrer"
            >
              PIN locations: Esri India ↗
            </a>
          )}
        </section>
      )}
    </div>
  );
}
