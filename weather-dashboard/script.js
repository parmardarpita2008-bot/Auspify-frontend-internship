
// ======================================
// SKYCAST WEATHER DASHBOARD
// Open-Meteo Weather API
// ======================================

// HTML Elements

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const statusMessage = document.getElementById("statusMessage");

let weatherData = null;
let currentCity = "";
let currentCountry = "";
let isCelsius = true;
let currentTimeZone = "UTC";
let temperatureChart = null;

let favorites = JSON.parse(
    localStorage.getItem("skycastFavorites") || "[]"
);


// ======================================
// WEATHER CONDITIONS
// ======================================

const weatherTypes = {
    0: ["Clear Sky", "☀️"],
    1: ["Mainly Clear", "🌤️"],
    2: ["Partly Cloudy", "⛅"],
    3: ["Overcast", "☁️"],
    45: ["Foggy", "🌫️"],
    48: ["Foggy", "🌫️"],
    51: ["Light Drizzle", "🌦️"],
    53: ["Drizzle", "🌦️"],
    55: ["Heavy Drizzle", "🌧️"],
    56: ["Freezing Drizzle", "🌧️"],
    57: ["Freezing Drizzle", "🌧️"],
    61: ["Light Rain", "🌦️"],
    63: ["Rain", "🌧️"],
    65: ["Heavy Rain", "🌧️"],
    66: ["Freezing Rain", "🌧️"],
    67: ["Freezing Rain", "🌧️"],
    71: ["Light Snow", "🌨️"],
    73: ["Snow", "❄️"],
    75: ["Heavy Snow", "❄️"],
    77: ["Snow Grains", "❄️"],
    80: ["Rain Showers", "🌦️"],
    81: ["Rain Showers", "🌧️"],
    82: ["Heavy Showers", "⛈️"],
    85: ["Snow Showers", "🌨️"],
    86: ["Heavy Snow Showers", "❄️"],
    95: ["Thunderstorm", "⛈️"],
    96: ["Thunderstorm with Hail", "⛈️"],
    99: ["Heavy Thunderstorm", "⛈️"]
};

function getWeather(code) {
    return weatherTypes[code] || ["Unknown Weather", "🌤️"];
}


// ======================================
// TEMPERATURE CONVERSION
// ======================================

function convertTemp(value) {
    if (value === null || value === undefined) {
        return "--";
    }

    return Math.round(
        isCelsius ? value : (value * 9 / 5) + 32
    );
}

function getUnit() {
    return isCelsius ? "°C" : "°F";
}


// ======================================
// DATE AND TIME
// ======================================

function formatTime(dateString) {
    if (!dateString) return "--:--";

    const date = new Date(dateString);

    return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    });
}

function updateDate() {
    const now = new Date();

    document.getElementById("monthYear").textContent =
        now.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
        });

    document.getElementById("fullDate").textContent =
        now.toLocaleDateString("en-US", {
            weekday: "long",
            month: "short",
            day: "numeric",
            year: "numeric"
        });

    document.getElementById("calendarDate").textContent =
        now.toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        });
}

function updateLocalTime() {
    try {
        document.getElementById("localTime").textContent =
            new Intl.DateTimeFormat("en-US", {
                timeZone: currentTimeZone,
                hour: "2-digit",
                minute: "2-digit",
                hour12: true
            }).format(new Date());
    } catch (error) {
        document.getElementById("localTime").textContent = "--:--";
    }
}


// ======================================
// SEARCH CITY
// ======================================

async function searchCity(city) {

    if (!city.trim()) {
        statusMessage.textContent = "Please enter a city name.";
        return;
    }

    try {

        searchBtn.disabled = true;
        searchBtn.textContent = "Loading...";

        statusMessage.textContent = "Searching city...";

        const geoURL =
            "https://geocoding-api.open-meteo.com/v1/search?name=" +
            encodeURIComponent(city) +
            "&count=1&language=en&format=json";

        const response = await fetch(geoURL);

        if (!response.ok) {
            throw new Error("Unable to find the city.");
        }

        const geoData = await response.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please try another name.");
        }

        const place = geoData.results[0];

        await loadWeather(
            place.latitude,
            place.longitude,
            place.name,
            place.country || "",
            place.timezone || "UTC"
        );

    } catch (error) {

        statusMessage.textContent = error.message;

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";

    }
}


// ======================================
// FETCH WEATHER API
// ======================================

async function loadWeather(lat, lon, city, country = "", timezone = "UTC") {

    try {

        statusMessage.textContent = "Getting live weather data...";

        const apiURL =
            "https://api.open-meteo.com/v1/forecast?" +
            `latitude=${lat}&longitude=${lon}` +
            "&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,surface_pressure,visibility" +
            "&hourly=temperature_2m,precipitation_probability,weather_code" +
            "&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,sunrise,sunset" +
            "&forecast_days=7&timezone=auto";

        const response = await fetch(apiURL);

        if (!response.ok) {
            throw new Error("Weather API is not responding.");
        }

        const data = await response.json();

        weatherData = data;
        currentCity = city;
        currentCountry = country;
        currentTimeZone = data.timezone || timezone;

        renderWeather();

        updateLocalTime();
        renderFavorites();
        updateFavoriteButton();

        statusMessage.textContent =
            "✓ Live weather updated successfully.";

    } catch (error) {

        statusMessage.textContent = error.message;

    }
}


// ======================================
// DISPLAY WEATHER
// ======================================

function renderWeather() {

    if (!weatherData) return;

    const current = weatherData.current;
    const daily = weatherData.daily;

    const weather = getWeather(current.weather_code);

    const temp = convertTemp(current.temperature_2m);
    const feels = convertTemp(current.apparent_temperature);

    // City Information

    document.getElementById("panelCity").textContent =
        currentCity;

    document.getElementById("panelCountry").textContent =
        currentCountry || "Weather Location";

    document.getElementById("locationName").textContent =
        currentCity + (currentCountry ? ", " + currentCountry : "");

    document.getElementById("coordinates").textContent =
        `Latitude: ${weatherData.latitude.toFixed(2)} | Longitude: ${weatherData.longitude.toFixed(2)}`;

    document.getElementById("sunCity").textContent =
        currentCity;

    // Temperature

    document.getElementById("temperature").textContent =
        `${temp}° ${isCelsius ? "C" : "F"}`;

    document.getElementById("weatherIcon").textContent =
        weather[1];

    document.getElementById("weatherDescription").textContent =
        weather[0];

    document.getElementById("weatherCondition").textContent =
        current.is_day ? "Daytime" : "Nighttime";

    document.getElementById("panelFeels").textContent =
        `Feels like ${feels}${getUnit()}`;

    // Overview

    document.getElementById("wind").textContent =
        Math.round(current.wind_speed_10m) + " km/h";

    document.getElementById("pressure").textContent =
        Math.round(current.surface_pressure) + " hPa";

    document.getElementById("uv").textContent =
        daily.uv_index_max[0];

    // Extra Details

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

    document.getElementById("feelsLike").textContent =
        feels + getUnit();

    document.getElementById("visibility").textContent =
        (current.visibility / 1000).toFixed(1) + " km";

    document.getElementById("precipitation").textContent =
        current.precipitation + " mm";

    // Sunrise and Sunset

    document.getElementById("sunrise").textContent =
        formatTime(daily.sunrise[0]);

    document.getElementById("sunset").textContent =
        formatTime(daily.sunset[0]);

    // Other Features

    renderRainForecast();
    renderChart();
    renderFavorites();
    updateFavoriteButton();
    updateCitySelector();

    document.getElementById("weatherSummary").textContent =
        `${currentCity} currently has ${weather[0].toLowerCase()} with a temperature of ${temp}${getUnit()}, humidity of ${current.relative_humidity_2m}% and wind speed of ${Math.round(current.wind_speed_10m)} km/h.`;
}


// ======================================
// RAIN CHANCE
// ======================================

function renderRainForecast() {

    const hourly = weatherData.hourly;

    const container = document.getElementById("rainForecast");

    container.innerHTML = "";

    const now = weatherData.current.time;

    let start = hourly.time.findIndex(time => time >= now);

    if (start < 0) start = 0;

    for (let i = start; i < Math.min(start + 4, hourly.time.length); i++) {

        const time = new Date(hourly.time[i]);

        const timeText = time.toLocaleTimeString("en-US", {
            hour: "numeric",
            hour12: true,
            timeZone: currentTimeZone
        });

        const chance = hourly.precipitation_probability[i] ?? 0;

        const row = document.createElement("div");
        row.className = "rain-row";

        const label = document.createElement("span");
        label.textContent = timeText;

        const bar = document.createElement("div");
        bar.className = "rain-bar";

        const fill = document.createElement("div");
        fill.style.width = chance + "%";

        bar.appendChild(fill);

        const value = document.createElement("span");
        value.textContent = chance + "%";

        row.append(label, bar, value);

        container.appendChild(row);

    }

    document.getElementById("rainChance").textContent =
        (hourly.precipitation_probability[start] ?? 0) + "%";
}


// ======================================
// WEEKLY TEMPERATURE GRAPH
// ======================================

function renderChart() {

    const daily = weatherData.daily;

    const labels = daily.time.map((date, index) => {

        if (index === 0) return "Today";

        return "Day " + (index + 1);

    });

    const averageTemps = daily.temperature_2m_max.map((max, i) =>
        (max + daily.temperature_2m_min[i]) / 2
    );

    const ctx = document.getElementById("temperatureChart");

    if (temperatureChart) {
        temperatureChart.destroy();
    }

    temperatureChart = new Chart(ctx, {

        type: "line",

        data: {

            labels: labels,

            datasets: [
                {
                    label: "Average Temperature",

                    data: averageTemps.map(convertTemp),

                    borderColor: "#285b96",

                    backgroundColor: "rgba(65, 126, 204, 0.12)",

                    borderWidth: 3,

                    fill: true,

                    tension: 0.45,

                    pointRadius: 4,

                    pointBackgroundColor: "#347cf1",

                    pointBorderColor: "#ffffff",

                    pointBorderWidth: 2
                }
            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    display: false
                },

                tooltip: {
                    callbacks: {
                        label: context =>
                            context.parsed.y + getUnit()
                    }
                }

            },

            scales: {

                y: {

                    beginAtZero: false,

                    grid: {
                        color: "#edf0f5",
                        borderDash: [3, 4]
                    },

                    ticks: {
                        color: "#8794a5",
                        font: {
                            size: 10
                        },
                        callback: value => value + getUnit()
                    }

                },

                x: {

                    grid: {
                        display: false
                    },

                    ticks: {
                        color: "#8794a5",
                        font: {
                            size: 10
                        }
                    }

                }

            }

        }

    });

}


// ======================================
// FAVORITE LOCATIONS
// ======================================

function renderFavorites() {

    const container = document.getElementById("favoriteList");

    container.innerHTML = "";

    if (favorites.length === 0) {

        container.textContent = "No saved locations yet.";

        return;
    }

    favorites.forEach(city => {

        const item = document.createElement("div");

        item.className = "saved-city";

        const name = document.createElement("span");

        name.textContent = "📍 " + city;

        name.addEventListener("click", () => {
            searchCity(city);
        });

        const remove = document.createElement("span");

        remove.textContent = "×";

        remove.className = "remove-city";

        remove.addEventListener("click", () => {

            favorites = favorites.filter(value => value !== city);

            localStorage.setItem(
                "skycastFavorites",
                JSON.stringify(favorites)
            );

            renderFavorites();
            updateFavoriteButton();

        });

        item.append(name, remove);

        container.appendChild(item);

    });

}


function updateFavoriteButton() {

    const button = document.getElementById("favoriteBtn");

    const exists = favorites.some(
        city => city.toLowerCase() === currentCity.toLowerCase()
    );

    button.textContent = exists ? "♥ Saved" : "♡ Add Favorite";

}


document.getElementById("favoriteBtn").addEventListener("click", () => {

    if (!currentCity) return;

    const exists = favorites.some(
        city => city.toLowerCase() === currentCity.toLowerCase()
    );

    if (exists) {

        favorites = favorites.filter(
            city => city.toLowerCase() !== currentCity.toLowerCase()
        );

    } else {

        favorites.push(currentCity);

    }

    localStorage.setItem(
        "skycastFavorites",
        JSON.stringify(favorites)
    );

    renderFavorites();
    updateFavoriteButton();

});


// ======================================
// CITY SELECTOR
// ======================================

function updateCitySelector() {

    const selector = document.getElementById("citySelector");

    selector.innerHTML = "";

    const option = document.createElement("option");

    option.value = "current";
    option.textContent = currentCity;

    selector.appendChild(option);

    favorites.forEach(city => {

        if (city.toLowerCase() === currentCity.toLowerCase()) return;

        const item = document.createElement("option");

        item.value = city;
        item.textContent = city;

        selector.appendChild(item);

    });

}

document.getElementById("citySelector").addEventListener("change", event => {

    if (event.target.value !== "current") {
        searchCity(event.target.value);
    }

});


// ======================================
// CELSIUS / FAHRENHEIT
// ======================================

document.getElementById("unitBtn").addEventListener("click", () => {

    isCelsius = !isCelsius;

    document.getElementById("unitBtn").textContent =
        isCelsius ? "°C / °F" : "°F / °C";

    if (weatherData) {
        renderWeather();
    }

});


// ======================================
// SEARCH EVENTS
// ======================================

searchBtn.addEventListener("click", () => {

    searchCity(cityInput.value);

});

cityInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        searchCity(cityInput.value);
    }

});


// ======================================
// MY CURRENT LOCATION
// ======================================

document.getElementById("locationBtn").addEventListener("click", () => {

    if (!navigator.geolocation) {

        statusMessage.textContent =
            "Location is not supported by this browser.";

        return;
    }

    statusMessage.textContent = "Getting your location...";

    navigator.geolocation.getCurrentPosition(

        position => {

            loadWeather(
                position.coords.latitude,
                position.coords.longitude,
                "My Location",
                "Current Location"
            );

        },

        error => {

            statusMessage.textContent =
                error.code === 1
                    ? "Location permission denied. Please search a city."
                    : "Unable to get your location. Try searching a city.";

        },

        {
            enableHighAccuracy: false,
            timeout: 10000
        }

    );

});


// ======================================
// SIDEBAR NAVIGATION
// ======================================

document.querySelectorAll(".menu-item").forEach(link => {

    link.addEventListener("click", () => {

        document.querySelectorAll(".menu-item").forEach(item => {
            item.classList.remove("active");
        });

        link.classList.add("active");

    });

});


// ======================================
// INITIAL SETUP
// ======================================

updateDate();

updateLocalTime();

renderFavorites();

searchCity("Ahmedabad");

setInterval(updateLocalTime, 30000);
