function processWeatherData(data) {
    const {
        currentConditions,
        address
    } = data;

    return {
        currentConditions,
        address
    };
}

export { processWeatherData };