document.addEventListener('DOMContentLoaded', () => {
    // --- 1. DOM Element Selection ---
    const searchForm = document.getElementById('search-form');
    const cityInput = document.getElementById('city-input');
    const weatherInfoDiv = document.getElementById('weather-info');
    const historyContainer = document.getElementById('history-container');
    const consoleLogDiv = document.getElementById('console-log');

    // --- 2. API Configuration ---
    // API Key updated with your provided key
    const API_KEY = 'dac69e19b8356ee35a2abe3015fe7e37';
    const API_BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

    // --- 3. Initial Setup ---
    loadSearchHistory();

    // --- 4. Event Listeners ---
    
    // Listen for form submission to search for a city
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const city = cityInput.value.trim();
        if (city) {
            fetchWeather(city);
            cityInput.value = '';
        } else {
            displayError('Please enter a city name.');
        }
    });

    // Use event delegation for history item clicks
    historyContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('history-item')) {
            const city = e.target.textContent;
            fetchWeather(city);
        }
    });

    // --- 5. Core Functions ---

    /**
     * Fetches weather data for a given city using async/await and demonstrates event loop.
     * @param {string} city - The name of the city to fetch weather for.
     */
    async function fetchWeather(city) {
        // Clear previous info and logs for a new search
        clearPageConsole();
        weatherInfoDiv.innerHTML = '<p>Loading...</p>';

        // 5a. Event Loop & Execution Order Analysis
        logToPageConsole('1. Sync: Execution Start');
        console.log('1. Sync: Execution Start');

        // Macrotask: Will run after the current script and microtasks are done.
        setTimeout(() => {
            logToPageConsole('4. Macrotask: setTimeout callback executed');
            console.log('4. Macrotask: setTimeout callback executed');
        }, 0);

        logToPageConsole('2. Sync: Initiating API call...');
        console.log('2. Sync: Initiating API call...');
        
        // This demonstrates `try...catch` for handling errors in async functions.
        try {
            const response = await fetch(`${API_BASE_URL}?q=${city}&appid=${API_KEY}&units=metric`);

            // Microtask: This promise will resolve immediately after the await completes.
            Promise.resolve().then(() => {
                logToPageConsole('3. Microtask: Promise resolved after fetch');
                console.log('3. Microtask: Promise resolved after fetch');
            });

            if (!response.ok) {
                // Handle HTTP errors like 404 (City Not Found)
                throw new Error(`City not found (${response.status})`);
            }

            const data = await response.json();
            logToPageConsole('[ASYNC] Data received successfully.');
            console.log('[ASYNC] Data received successfully.', data);

            displayWeather(data);
            saveToHistory(data.name);

        } catch (error) {
            // Catches network errors or errors thrown from the try block.
            console.error('Fetch Error:', error);
            displayError(error.message);
            logToPageConsole(`[ERROR] ${error.message}`);
        }
        
        logToPageConsole('5. Sync: Execution End');
        console.log('5. Sync: Execution End');

        /*
        // Alternative using .then()/.catch() for promise handling:
        fetch(`${API_BASE_URL}?q=${city}&appid=${API_KEY}&units=metric`)
            .then(response => {
                if (!response.ok) throw new Error(`City not found (${response.status})`);
                return response.json();
            })
            .then(data => {
                displayWeather(data);
                saveToHistory(data.name);
            })
            .catch(error => {
                console.error('Fetch Error:', error);
                displayError(error.message);
            });
        */
    }

    /**
     * Displays weather data on the UI.
     * @param {object} data - The weather data object from the API.
     */
    function displayWeather(data) {
        weatherInfoDiv.innerHTML = `
            <p><span class="weather-label">City:</span> ${data.name}, ${data.sys.country}</p>
            <p><span class="weather-label">Temperature:</span> ${data.main.temp} °C</p>
            <p><span class="weather-label">Weather:</span> ${data.weather[0].main} (${data.weather[0].description})</p>
            <p><span class="weather-label">Humidity:</span> ${data.main.humidity}%</p>
            <p><span class="weather-label">Wind Speed:</span> ${data.wind.speed} m/s</p>
        `;
    }

    /**
     * Displays an error message on the UI.
     * @param {string} message - The error message to display.
     */
    function displayError(message) {
        weatherInfoDiv.innerHTML = `<p class="error-message">${message}</p>`;
    }

    // --- 6. Local Storage Functions ---

    /**
     * Loads and displays search history from Local Storage.
     */
    function loadSearchHistory() {
        const history = getHistoryFromStorage();
        historyContainer.innerHTML = ''; // Clear current display
        history.forEach(city => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            historyItem.textContent = city;
            historyContainer.appendChild(historyItem);
        });
    }

    /**
     * Saves a successfully searched city to Local Storage.
     * @param {string} city - The name of the city to save.
     */
    function saveToHistory(city) {
        let history = getHistoryFromStorage();
        // Add to the front and remove duplicates (case-insensitive)
        const normalizedCity = city.toLowerCase();
        history = history.filter(h => h.toLowerCase() !== normalizedCity);
        history.unshift(city);

        // Keep history to a reasonable size, e.g., 10 items
        if (history.length > 10) {
            history.pop();
        }

        localStorage.setItem('weatherSearchHistory', JSON.stringify(history));
        loadSearchHistory(); // Refresh the UI
    }

    /**
     * Retrieves the search history array from Local Storage.
     * @returns {string[]} - An array of city names.
     */
    function getHistoryFromStorage() {
        const history = localStorage.getItem('weatherSearchHistory');
        return history ? JSON.parse(history) : [];
    }

    // --- 7. On-Page Console Logging Helper ---

    /**
     * Logs a message to the on-page console element.
     * @param {string} message - The message to log.
     */
    function logToPageConsole(message) {
        const p = document.createElement('p');
        p.textContent = message;
        consoleLogDiv.appendChild(p);
        // Auto-scroll to the bottom
        consoleLogDiv.scrollTop = consoleLogDiv.scrollHeight;
    }

    /**
     * Clears the on-page console.
     */
    function clearPageConsole() {
        consoleLogDiv.innerHTML = '';
    }
});