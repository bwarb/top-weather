import "./styles.css"
import defaultBackground from "./bg-img/default.jpg";

const apiKey = "YHMUC36PXL2UUBAUSKEWM3GLV";

document.body.style.backgroundImage = `url("${defaultBackground}")`;

async function getWeatherData(location) {
    const response = await fetch(`https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${location}?key=${apiKey}`);
    if (!response.ok) {
        throw new Error("Unable to fetch weather data");
    }
    
    const weatherData = await response.json();
    return {
        currentConditions: weatherData.currentConditions,
        forecast: weatherData.days
    };
};

const form = document.querySelector('form');
const errorAlert = document.querySelector("#locationError");

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(form);

    const location = formData.get('location');
    try {
        const weatherData = await getWeatherData(location);
        displayWeather(weatherData)
    } catch (error) {
        console.log(error);
        errorAlert.textContent = "Invalid location"
    }
    
})

async function displayWeather(weatherData) {
    const forecast = document.getElementById("forecast");
    forecast.classList.remove("hidden");
    await loadBackground(weatherData.currentConditions.icon);
    await displayCurrentConditions(weatherData)
    displayTodayForecast(weatherData)
    displayTwoWeekForecast(weatherData);
}

async function loadWeatherIcon(iconName) {
    const iconModule = await import(`./img/${iconName}.svg`);

    return iconModule.default;
}

async function loadBackground(backgroundName) {
    const backgroundImage = await import(`./bg-img/${backgroundName}.jpg`);

    document.body.style.backgroundImage = `url("${backgroundImage.default}")`;
}

async function displayCurrentConditions(weatherData) {
    const currentConditionsIcon = document.querySelector('#currentConditionsIcon');
    const currentConditionsDetails = document.querySelector('#currentConditionsDetails');
    currentConditionsIcon.src = await loadWeatherIcon(weatherData.currentConditions.icon);
    currentConditionsDetails.innerHTML = "";

    const details = {
        Conditions: 'conditions',
        Temperature: 'temp',
        'Feels Like': 'feelslike',
        Visibility: 'visibility',
        'Wind Speed': 'windspeed',
        'UV Index': 'uvIndex',
        Sunrise: 'sunrise',
        Sunset: 'sunset'
    };
    for (const [label, property] of Object.entries(details)) {
        const p = document.createElement('p');
        p.textContent = `${label}: ${weatherData.currentConditions[property]}`;
        currentConditionsDetails.appendChild(p);
    }
}

async function displayTodayForecast(weatherData) {
    const todayForecastDiv = document.getElementById('todayForecastContent');
    todayForecastDiv.innerHTML = "";
    weatherData.forecast[0].hours.forEach(hour => {
        const card = document.createElement('div')
        const time = document.createElement('p');
        const temp = document.createElement('p');
        time.textContent = formatTime(hour.datetime);
        temp.textContent = hour.temp;
        card.appendChild(time);
        card.appendChild(temp);
        todayForecastDiv.appendChild(card);
})
}

async function displayTwoWeekForecast(weatherData) {
    const container = document.getElementById('twoWeekForecast');
    container.innerHTML = "";
    weatherData.forecast.forEach(day => {
        const card = document.createElement('div');
        card.classList.add('twoWeekForecastCard');
        const date = document.createElement('p');
        const hi = document.createElement('p');
        const lo = document.createElement('p');
        date.textContent = day.datetime;
        hi.textContent = `Hi: ${day.tempmax}`;
        lo.textContent = `Lo: ${day.tempmin}`;
        card.appendChild(date);
        card.appendChild(hi);
        card.appendChild(lo);
        container.appendChild(card);
    });
}

function formatTime(time24) {
    const [hours, minutes] = time24.split(':');
    const date = new Date();
    date.setHours(hours, minutes, 0);
    return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });
}