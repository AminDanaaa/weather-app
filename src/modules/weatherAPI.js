import { WeatherAPIError } from "./classes/WeatherAPIError.js";

const BASE_URL = "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline";

const REQUEST_TIMEOUT = 10_000;

function validateLocation(location) {
    if (typeof location !== "string" || !location.trim()) {
        throw new TypeError("A valid location is required.");
    }

    return location.trim();
}

function prepareURL(location) {
    const url = new URL(
        `${BASE_URL}/${encodeURIComponent(location)}`
    );

    url.searchParams.set("unitGroup", "metric");
    url.searchParams.set("contentType", "json");
    url.searchParams.set("include", "current,hours,days");

    return url;
}

function responseStatusHandler(status) {
    switch (status) {
        case 400:
            throw new WeatherAPIError("Invalid location or request.", status);

        case 401:
            throw new WeatherAPIError("Invalid API key.", status);

        case 403:
            throw new WeatherAPIError("Weather API access denied.", status);

        case 404:
            throw new WeatherAPIError("Weather resource not found.", status);

        case 408:
            throw new WeatherAPIError("Weather API request timed out.", status);

        case 429:
            throw new WeatherAPIError("Too many requests. Try again later.", status);

        default:
            if (status >= 500) {
                throw new WeatherAPIError("Weather service is temporarily unavailable.", status);
            }

            throw new WeatherAPIError(`Weather API error: HTTP ${status}`, status);
    }
}

async function requestData(location) {
    const validLocation = validateLocation(location);
    const url = prepareURL(validLocation);
    const controller = new AbortController();

    const timeout = setTimeout(
        () => controller.abort(), REQUEST_TIMEOUT
    );

    try {
        const response = await fetch(url, {
            signal: controller.signal
        });

        if (!response.ok) {
            responseStatusHandler(response.status);
        }

        return await response.json();

    } catch (error) {
        if (error.name === "AbortError") {
            throw new WeatherAPIError("Weather request timed out.", null);
        }

        throw error;

    } finally {
        clearTimeout(timeout);
    }
}

export { requestData };