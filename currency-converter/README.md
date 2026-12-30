# Currency Converter

A responsive currency converter built with HTML, CSS and vanilla JavaScript. It uses the [Frankfurter API](https://frankfurter.dev/) to retrieve exchange rates and convert amounts between supported currencies.

## What it does

- Converts amounts between supported currencies.
- Dynamically loads available currencies from the API.
- Fetches exchange rates when a conversion is requested.
- Formats converted amounts using currency-specific formatting.
- Displays the exchange-rate date.
- Handles invalid input and API errors.
- Supports same-currency conversion without an API request.
- Provides a responsive interface for different screen sizes.

## How to use

1. Open `index.html` in your browser.
2. Enter the amount you want to convert.
3. Select the source currency.
4. Select the target currency.
5. Click **Convert**.
6. View the converted amount and exchange-rate date.

## API

This project uses the free [Frankfurter API](https://frankfurter.dev/).

- No API key is required.
- Currency list endpoint: `/v2/currencies`
- Exchange rate endpoint: `/v2/rate/{base}/{quote}`

**Note:** Frankfurter provides reference exchange rates, not second-by-second market prices.

## What I learned

Through this project, I practised:

- Using the JavaScript Fetch API to retrieve external data.
- Working with asynchronous JavaScript using `async/await`.
- Handling HTTP errors and network failures.
- Dynamically creating and updating HTML elements using the DOM.
- Validating user input before processing data.
- Managing loading states during asynchronous operations.
- Formatting numbers using the `Intl.NumberFormat` API.
- Improving accessibility with semantic HTML and ARIA attributes.
- Building responsive layouts using CSS.

## Technologies used

- HTML5
- CSS3
- Vanilla JavaScript
- Frankfurter API

## Credits

- Developer: vaibhav-162006
- Exchange-rate data: [Frankfurter API](https://frankfurter.dev/)
