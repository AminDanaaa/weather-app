class WeatherAPIError extends Error {
    constructor(message, status) {
        super(message);

        this.name = "WeatherAPIError";
        this.status = status;
    }
}

export { WeatherAPIError };