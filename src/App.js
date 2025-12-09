import './App.css';

import React, { useState, useEffect, useRef } from "react";
import "./App.css";

function WeatherCard({ data }) {
  if (!data) return null;

  const { name } = data.location;
  const { temp_c, feelslike_c, condition, humidity, wind_kph, pressure_mb } = data.current;

  return (
    <div className="mt-6 bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-2xl w-full max-w-xl text-white animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">{name}</h2>
          <p className="capitalize mt-1">{condition.text}</p>
        </div>
        <div className="flex items-center gap-4">
          <img src={`https:${condition.icon}`} alt="weather icon" className="w-24 h-24" />
          <div className="text-right">
            <p className="text-6xl font-extrabold">{Math.round(temp_c)}°C</p>
            <p className="text-sm">Feels like {Math.round(feelslike_c)}°C</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
        <div className="bg-white/5 p-3 rounded-xl text-center">
          <p className="text-xs">Humidity</p>
          <p className="font-semibold">{humidity}%</p>
        </div>
        <div className="bg-white/5 p-3 rounded-xl text-center">
          <p className="text-xs">Wind</p>
          <p className="font-semibold">{wind_kph} kph</p>
        </div>
        <div className="bg-white/5 p-3 rounded-xl text-center">
          <p className="text-xs">Pressure</p>
          <p className="font-semibold">{pressure_mb} hPa</p>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [city, setCity] = useState("");
  const [query, setQuery] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dark, setDark] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("dark")) || false;
    } catch {
      return false;
    }
  });

  const suggestions = ["Mumbai", "Delhi", "Bengaluru", "London", "New York", "Tokyo", "Pune"];
  const debounceRef = useRef(null);

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("dark", JSON.stringify(dark));
  }, [dark]);

  useEffect(() => {
    if (!query) return;

    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchWeather(query);
    }, 600);

    return () => clearTimeout(debounceRef.current);
  }, [query]);

  const fetchWeather = async (q) => {
    setLoading(true);
    setError("");
    setWeather(null);

    try {
      const apiKey = process.env.REACT_APP_WEATHER_KEY;
      const url = `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${encodeURIComponent(
        q
      )}&aqi=no`;

      const res = await fetch(url);
      if (!res.ok) throw new Error("City not found");

      const data = await res.json();
      setWeather(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const onSearch = () => {
    if (!city.trim()) return setError("Please enter a city name");
    setQuery(city.trim());
  };

  const onKey = (e) => e.key === "Enter" && onSearch();
  const handleSuggestion = (s) => {
    setCity(s);
    setQuery(s);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 transition-colors duration-500 bg-gradient-to-br from-sky-400 via-indigo-500 to-purple-600 dark:from-slate-800 dark:via-slate-900 dark:to-black">
      <div className="w-full max-w-3xl">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-4xl font-extrabold text-white drop-shadow-lg">Weatherify</h1>
            <p className="text-sm text-white/80 mt-1">Beautiful, fast & simple — powered by WeatherAPI</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setDark((d) => !d)}
              aria-label="toggle dark"
              className="p-2 rounded-lg bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm"
            >
              {dark ? <span className="text-xl">☀️</span> : <span className="text-xl">🌙</span>}
            </button>

            <a
              href="https://www.weatherapi.com/"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-white/80 underline"
            >
              Data by WeatherAPI
            </a>
          </div>
        </header>

        <main>
          <div className="bg-white/10 dark:bg-white/5 backdrop-blur-xl p-6 rounded-3xl shadow-2xl">
            <div className="flex gap-3 items-start">
              <div className="flex-1">
                <div className="relative">
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    onKeyDown={onKey}
                    placeholder="Search city (e.g. Mumbai, London)"
                    className="w-full p-3 pl-4 rounded-xl bg-white/20 placeholder:text-white/70 text-white outline-none"
                  />

                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-2">
                    <button
                      onClick={() => {
                        setCity("");
                        setQuery("");
                        setWeather(null);
                        setError("");
                      }}
                      className="p-2 rounded-lg bg-white/10 hover:bg-white/20"
                      title="Clear"
                    >
                      ✕
                    </button>
                    <button
                      onClick={onSearch}
                      className="p-2 rounded-lg bg-yellow-400 text-black font-semibold hover:bg-yellow-300"
                    >
                      Search
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      onClick={() => handleSuggestion(s)}
                      className="text-xs bg-white/10 px-3 py-1 rounded-full hover:bg-white/20"
                    >
                      {s}
                    </button>
                  ))}
                </div>

                {error && <p className="mt-3 text-sm text-red-300 animate-fadeIn">{error}</p>}

                {loading && (
                  <div className="mt-6 p-6 rounded-xl bg-white/5 flex items-center justify-center animate-fadeIn">
                    <svg className="w-10 h-10 animate-spin" viewBox="0 0 50 50">
                      <circle cx="25" cy="25" r="20" strokeWidth="5" stroke="white" strokeOpacity="0.2" fill="none" />
                      <path d="M25 5a20 20 0 0114.14 34.14" strokeWidth="5" stroke="white" strokeLinecap="round" fill="none" />
                    </svg>
                  </div>
                )}

                {!loading && weather && <WeatherCard data={weather} />}
              </div>

              <div className="w-64 hidden md:block">
                <div className="p-4 rounded-2xl bg-white/10 text-white text-sm">
                  <h3 className="font-semibold mb-2">Tips</h3>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Type a city name & press Enter</li>
                    <li>Use suggestions for instant results</li>
                    <li>Toggle dark mode anytime</li>
                  </ul>
                </div>

                <div className="mt-4 p-4 rounded-2xl bg-white/10 text-white text-sm">
                  <h3 className="font-semibold mb-2">Quick facts</h3>
                  <p>Temperatures are shown in Celsius.</p>
                </div>
              </div>
            </div>
          </div>

          <footer className="mt-6 text-center text-white/70 text-xs">
            Built with ❤️ using React + Tailwind 
          </footer>
        </main>
      </div>
    </div>
  );
}
