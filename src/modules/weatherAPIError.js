class weatherAPIError extends Error {
    constructor(message, status) {
        super(message);

        this.name = "WeatherAPIError";
        this.status = status;
    }
}

export { weatherAPIError };