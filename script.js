const apiKey = "YOUR_API_KEY_HERE";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const themeToggle = document.getElementById("themeToggle");

const cityName = document.getElementById("cityName");
const dateElement = document.getElementById("date");
const temperature = document.getElementById("temperature");
const weatherDescription = document.getElementById("weatherDescription");
const weatherIcon = document.getElementById("weatherIcon");

const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");

const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");

const forecastContainer = document.getElementById("forecastContainer");
const recentSearches = document.getElementById("recentSearches");
const errorMessage = document.getElementById("errorMessage");


// Search button
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();

    if (city !== "") {
        getWeather(city);
    }
});


// Enter key search
cityInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        searchBtn.click();
    }
});


// Get current weather
async function getWeather(city) {

    try {

        errorMessage.textContent = "Loading weather...";

        const weatherURL =
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

        const response = await fetch(weatherURL);

        if (!response.ok) {
            throw new Error("City not found");
        }

        const data = await response.json();

        displayWeather(data);

        getForecast(data.coord.lat, data.coord.lon);

        saveRecentSearch(city);

        errorMessage.textContent = "";

    } catch (error) {

        errorMessage.textContent =
            "City not found. Please try again.";

    }
}


// Display weather
function displayWeather(data) {

    cityName.textContent = `${data.name}, ${data.sys.country}`;

    temperature.textContent =
        `${Math.round(data.main.temp)}°C`;

    weatherDescription.textContent =
        data.weather[0].description;

    feelsLike.textContent =
        `${Math.round(data.main.feels_like)}°C`;

    humidity.textContent =
        `${data.main.humidity}%`;

    windSpeed.textContent =
        `${Math.round(data.wind.speed * 3.6)} km/h`;

    weatherIcon.src =
        `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;

    sunrise.textContent =
        formatTime(data.sys.sunrise);

    sunset.textContent =
        formatTime(data.sys.sunset);

    updateDate();
}


// Format sunrise and sunset time
function formatTime(timestamp) {

    return new Date(timestamp * 1000).toLocaleTimeString(
        [],
        {
            hour: "2-digit",
            minute: "2-digit"
        }
    );
}


// Update date
function updateDate() {

    const today = new Date();

    dateElement.textContent =
        today.toLocaleDateString(
            "en-US",
            {
                weekday: "long",
                month: "long",
                day: "numeric"
            }
        );
}


// Get 5-day forecast
async function getForecast(lat, lon) {

    try {

        const forecastURL =
            `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

        const response = await fetch(forecastURL);

        const data = await response.json();

        displayForecast(data);

    } catch (error) {

        console.log("Forecast error");

    }
}


// Display forecast
function displayForecast(data) {

    forecastContainer.innerHTML = "";

    const dailyForecast = data.list.filter(item =>
        item.dt_txt.includes("12:00:00")
    );

    dailyForecast.slice(0, 5).forEach(item => {

        const date = new Date(item.dt * 1000);

        const day = date.toLocaleDateString(
            "en-US",
            {
                weekday: "short"
            }
        );

        forecastContainer.innerHTML += `
            <div class="forecast-card">

                <h4>${day}</h4>

                <img
                    src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png"
                    alt="Weather icon"
                >

                <p>${Math.round(item.main.temp)}°C</p>

            </div>
        `;
    });
}


// Use current location
locationBtn.addEventListener("click", () => {

    if (navigator.geolocation) {

        errorMessage.textContent =
            "Getting your location...";

        navigator.geolocation.getCurrentPosition(
            position => {

                getWeatherByLocation(
                    position.coords.latitude,
                    position.coords.longitude
                );

            },

            () => {

                errorMessage.textContent =
                    "Unable to get your location.";

            }
        );

    } else {

        errorMessage.textContent =
            "Geolocation is not supported.";

    }

});


// Weather by location
async function getWeatherByLocation(lat, lon) {

    try {

        const weatherURL =
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

        const response = await fetch(weatherURL);

        const data = await response.json();

        displayWeather(data);

        getForecast(lat, lon);

        saveRecentSearch(data.name);

        errorMessage.textContent = "";

    } catch (error) {

        errorMessage.textContent =
            "Unable to load weather.";

    }
}


// Save recent searches
function saveRecentSearch(city) {

    let searches =
        JSON.parse(localStorage.getItem("recentCities")) || [];

    city = city.trim();

    searches = searches.filter(
        item => item.toLowerCase() !== city.toLowerCase()
    );

    searches.unshift(city);

    searches = searches.slice(0, 5);

    localStorage.setItem(
        "recentCities",
        JSON.stringify(searches)
    );

    displayRecentSearches();
}


// Display recent searches
function displayRecentSearches() {

    const searches =
        JSON.parse(localStorage.getItem("recentCities")) || [];

    recentSearches.innerHTML = "";

    searches.forEach(city => {

        const button =
            document.createElement("button");

        button.classList.add("recent-city");

        button.textContent = city;

        button.addEventListener("click", () => {
            getWeather(city);
        });

        recentSearches.appendChild(button);

    });
}


// Dark mode
themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const icon =
        themeToggle.querySelector("i");

    if (document.body.classList.contains("dark")) {

        icon.className = "fa-solid fa-sun";

        localStorage.setItem("theme", "dark");

    } else {

        icon.className = "fa-solid fa-moon";

        localStorage.setItem("theme", "light");

    }

});


// Load saved theme
function loadTheme() {

    const savedTheme =
        localStorage.getItem("theme");

    if (savedTheme === "dark") {

        document.body.classList.add("dark");

        themeToggle.querySelector("i").className =
            "fa-solid fa-sun";

    }

}


// Initial load
loadTheme();

displayRecentSearches();

getWeather("London");