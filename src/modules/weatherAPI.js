function prepareURL(location) {
    const url = new URL(
        `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(location)}`
    );
    url.searchParams.append("unitGroup", "metric");
    url.searchParams.append("contentType", "json");
    return url;
}

function responseStatusHandler(status) {
    switch (status) {
        case 400:
            const error = new Error(`Could not find weather data for the requested location.`);
            error.isInputError = true;
            throw error;
        case 429:
            throw new Error(`Too many requests. Please try again later.`);
        default:
            throw new Error(`Weather service error: HTTP ${status}`);
    }
}

async function requestData(location) {
    const url = prepareURL(location);
    try {
        const response = await fetch(url);
        if (!response.ok) {
            responseStatusHandler(response.status);
        }
        return await response.json();
    } catch (err) {
        console.log(err);
    }
}

export { requestData };