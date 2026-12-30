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
            throw new Error("Invalid location or request.");

        case 401:
            throw new Error("Invalid API key.");

        case 403:
            throw new Error("Weather API access denied.");

        case 404:
            throw new Error("Weather resource not found.");

        case 408:
            throw new Error("Weather API request timed out.");

        case 429:
            throw new Error("Too many requests. Try again later.");

        default:
            if (status >= 500) {
                throw new Error("Weather service is temporarily unavailable.");
            }

            throw new Error(`Weather API error: HTTP ${status}`);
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
            throw new Error("Weather request timed out.");
        }

        throw error;

    } finally {
        clearTimeout(timeout);
    }
}

export { requestData };