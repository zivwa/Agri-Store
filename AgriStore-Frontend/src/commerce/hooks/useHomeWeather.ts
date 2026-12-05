import { useEffect, useState } from "react";
import {
  fetchHomeWeather,
  searchWeatherLocations,
  WeatherLocationEmpty,
  type HomeWeather,
  type WeatherLocation,
} from "../services/weather";
import { homeCopy } from "../data/homeCopy";

type Request = { query: string } | { location: WeatherLocation };
export type WeatherState = {
  status: "idle" | "loading" | "choosing" | "ready" | "empty" | "error";
  data?: HomeWeather;
  choices?: WeatherLocation[];
  message?: string;
};
export function useHomeWeather() {
  const [request, setRequest] = useState<Request | null>(() => {
    try {
      const pin = localStorage.getItem("agristore-pincode");
      return { query: pin && /^[1-9]\d{5}$/.test(pin) ? pin : "560001" };
    } catch {
      return { query: "560001" };
    }
  });
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<WeatherState>({
    status: request ? "loading" : "idle",
  });
  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    let active = true;
    setState({ status: "loading" });
    (async () => {
      let location: WeatherLocation;
      if ("query" in request) {
        const choices = await searchWeatherLocations(request.query, controller.signal);
        if (choices.length > 1) {
          if (active) setState({ status: "choosing", choices });
          return;
        }
        location = choices[0];
      } else location = request.location;
      const data = await fetchHomeWeather(location, controller.signal);
      if (active) setState({ status: "ready", data });
    })()
      .catch((error) => {
        if (active)
          setState({
            status: error instanceof WeatherLocationEmpty ? "empty" : "error",
            message: error instanceof Error && error.name !== "AbortError"
              ? error.message : homeCopy.weather.unavailable,
          });
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [request, version]);
  // Refresh weather while the Home route is mounted. Device coordinates are not stored.
  useEffect(() => {
    const timer = setInterval(() => setVersion((v) => v + 1), 15 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);
  return {
    ...state,
    choose: (query: string) => setRequest({ query: query.trim() }),
    locate: (location: WeatherLocation) => setRequest({ location }),
    retry: () => setVersion((v) => v + 1),
  };
}
