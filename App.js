import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";
import IntroScreen from "./IntroScreen";

function App() {
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState(null);
  const [manualMode, setManualMode] = useState(false);
  const [city, setCity] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [location, setLocation] = useState({ latitude: null, longitude: null });
  const [showIntro, setShowIntro] = useState(true);

  const weatherApiKey = "08fd9daa39ccbe3d36b10114d1ff55d2";
  const geoApiKey = "8cf93fffdemsh28df1ff733f96dfp1cbc27jsnf3dad7e03fdd";

  const { latitude, longitude } = location;

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setManualMode(false);
        },
        () => {
          setManualMode(true);
          setError("Location access denied or unavailable. Please search city manually.");
        }
      );
    } else {
      setManualMode(true);
      setError("Geolocation is not supported by your browser. Please search city manually.");
    }
  }, []);

  useEffect(() => {
    if (latitude && longitude) {
      fetchWeatherByCoords(latitude, longitude);
    }
  }, [latitude, longitude]);

  const fetchWeatherByCoords = async (lat, lon) => {
    try {
      const res = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${weatherApiKey}`
      );
      setWeather(res.data);
      setError(null);
    } catch {
      setError("Failed to fetch weather data.");
    }
  };

  const fetchWeatherByCity = async (cityName) => {
    try {
      const res = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&units=metric&appid=${weatherApiKey}`
      );
      setWeather(res.data);
      setError(null);
      setSuggestions([]);
    } catch {
      setError("City not found. Try again.");
    }
  };

  const handleCityInput = async (e) => {
    const input = e.target.value;
    setCity(input);
    if (input.length > 2) {
      try {
        const res = await axios.get(`https://wft-geo-db.p.rapidapi.com/v1/geo/cities`, {
          params: { namePrefix: input, limit: 5, sort: "-population" },
          headers: {
            "X-RapidAPI-Key": geoApiKey,
            "X-RapidAPI-Host": "wft-geo-db.p.rapidapi.com",
          },
        });
        setSuggestions(res.data.data.map((city) => city.name));
      } catch (err) {
        console.error(err);
      }
    } else {
      setSuggestions([]);
    }
  };

  const handleFinishIntro = () => {
    setShowIntro(false);
  };

  const getWeatherClass = () => {
    if (!weather) return "default";

    const main = weather.weather[0].main.toLowerCase();

    if (main.includes("clear")) return "sun";
    if (main.includes("rain")) return "rain";
    if (main.includes("snow")) return "snow";
    if (main.includes("storm") || main.includes("thunderstorm")) return "storm";
    if (main.includes("wind")) return "wind";
    if (main.includes("cloud")) return "cloud";

    return "default";
  };

  const renderWeatherAnimation = () => {
    if (!weather) return null;

    const main = weather.weather[0].main.toLowerCase();

    if (main.includes("clear")) {
      return (
        <div className="sunny">
          <div className="sun">
            <div className="sun-ray"></div>
            <div className="sun-ray"></div>
            <div className="sun-ray"></div>
          </div>
        </div>
      );
    }

    if (main.includes("cloud")) {
      return (
        <div className="cloudy">
          <div className="cloud"></div>
          <div className="cloud cloud2"></div>
        </div>
      );
    }

    if (main.includes("rain")) {
      return (
        <div className="rainy">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="raindrop"
              style={{
                left: `${Math.random() * 100}%`,
                animationDuration: `${0.5 + Math.random() * 0.5}s`,
                animationDelay: `${Math.random() * 2}s`,
              }}
            ></div>
          ))}
        </div>
      );
    }

    if (main.includes("snow")) {
      return (
        <div className="snow-container">
          {[...Array(20)].map((_, i) => (
            <div key={i} className="snowflake">❄️</div>
          ))}
        </div>
      );
    }

    if (main.includes("thunder") || main.includes("storm")) {
      return (
        <div className="stormy">
          <div className="cloud storm-cloud"></div>
          <div className="lightning-flash"></div>
        </div>
      );
    }

    if (main.includes("wind")) {
      return (
        <div className="windy">
          <div className="wind-swirls">
            <div className="swirl"></div>
            <div className="swirl"></div>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <>
      {showIntro ? (
        <IntroScreen onFinish={handleFinishIntro} />
      ) : (
        <div className={`weather-card ${getWeatherClass()}`}>
          <h1>🌤️ Weather App</h1>
          {weather ? (
            <div>
              <h2>
                {weather.name}, {weather.sys?.country}
              </h2>
              <p>🌡 {weather.main.temp}°C</p>
              <p>☁ {weather.weather[0].description}</p>
              {renderWeatherAnimation()}
            </div>
          ) : (
            <>
              <p>{error || "Fetching weather..."}</p>

              {manualMode && (
                <div className="input-group">
                  <input
                    type="text"
                    value={city}
                    onChange={handleCityInput}
                    placeholder="Enter city name"
                  />
                  {suggestions.length > 0 && (
                    <ul className="suggestions">
                      {suggestions.map((s, idx) => (
                        <li
                          key={idx}
                          onClick={() => {
                            setCity(s);
                            fetchWeatherByCity(s);
                          }}
                        >
                          {s}
                        </li>
                      ))}
                    </ul>
                  )}
                  <button onClick={() => fetchWeatherByCity(city)}>Get Weather</button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </>
  );
}

export default App;
