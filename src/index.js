// "Side effect Import" of the main CSS to load it on Webpack.
import "./styles/styles.css";



// Main:
import { requestData } from "./modules/weatherAPI.js";

requestData("berlin").then(
    data => {
        console.log(data);
    }
).catch(
    error => {
        console.log(error);
    }
);