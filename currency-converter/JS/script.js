
const API_URL = "https://api.frankfurter.dev/v2";

const amountInput = document.getElementById("amount");
const fromCurrency = document.getElementById("from-currency");
const toCurrency = document.getElementById("to-currency");
const convertButton = document.getElementById("convert-btn");
const resultElement = document.getElementById("result");
const errorElement = document.getElementById("error-message");
const loader = document.getElementById("loader");

let isConverting = false;
let currenciesLoaded = false;


function isValidAmount() {
  const amount = Number(amountInput.value.trim()) || 0;

  return (
    Number.isFinite(amount) &&
    amount > 0
  );
}


function updateConvertButtonState() {
  convertButton.disabled =
    isConverting ||
    !currenciesLoaded ||
    !isValidAmount() ||
    !fromCurrency.value ||
    !toCurrency.value;
}


async function loadCurrencies() {
  try {
    const response = await fetch(`${API_URL}/currencies`);

    if (!response.ok) {
      throw new Error(`Currency request failed: ${response.status}`);
    }

    const currencies = await response.json();

    if (!Array.isArray(currencies) || currencies.length === 0) {
      throw new Error("Invalid currency list received.");
    }

    currencies.forEach((currency) => {
      const optionText = `${currency.iso_code} - ${currency.name}`;

      fromCurrency.add(
        new Option(optionText, currency.iso_code)
      );

      toCurrency.add(
        new Option(optionText, currency.iso_code)
      );
    });

    fromCurrency.value = "USD";
    toCurrency.value = "INR";

    currenciesLoaded = true;
    updateConvertButtonState();

  } catch (error) {
    console.error("Currency loading failed:", error);

    errorElement.textContent =
      "Could not load currencies. Please check your connection and try again.";

    currenciesLoaded = false;
    updateConvertButtonState();
  }
}


async function convertCurrency() {
  if (isConverting) return;

  const amount = Number(amountInput.value.trim()) || 0;
  const from = fromCurrency.value;
  const to = toCurrency.value;

  errorElement.textContent = "";


  if (!isValidAmount()) {
    errorElement.textContent =
      "Please enter an amount greater than zero.";

    updateConvertButtonState();
    return;
  }

  if (!currenciesLoaded || !from || !to) {
    errorElement.textContent =
      "Please wait until currencies are loaded.";

    updateConvertButtonState();
    return;
  }


  isConverting = true;
  updateConvertButtonState();

  convertButton.textContent = "Converting...";
  loader.hidden = false;

  try {
    let rate = 1;
    let date = "Same currency";


    if (from !== to) {
      const response = await fetch(
        `${API_URL}/rate/${encodeURIComponent(from)}/${encodeURIComponent(to)}`
      );

      if (!response.ok) {
        throw new Error(
          `Exchange rate request failed: ${response.status}`
        );
      }

      const data = await response.json();

      if (!Number.isFinite(data.rate) || data.rate <= 0) {
        throw new Error("Invalid exchange rate received.");
      }

      rate = data.rate;
      date = data.date;
    }

    const convertedAmount = amount * rate;

    const formattedResult = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: to,
      maximumFractionDigits: 2
    }).format(convertedAmount);

    resultElement.textContent =
      `${amount} ${from} = ${formattedResult}`;

    if (from !== to) {
      resultElement.textContent += ` (Rate date: ${date})`;
    }

  } catch (error) {
    console.error("Currency conversion failed:", error);

    if (error instanceof TypeError) {
      errorElement.textContent =
        "Network error. Please check your internet connection.";
    } else if (error.message.includes("Invalid exchange rate")) {
      errorElement.textContent =
        "Invalid exchange rate received. Please try again.";
    } else {
      errorElement.textContent =
        "Unable to fetch exchange rates. Please try again.";
    }

  } finally {

    isConverting = false;
    loader.hidden = true;
    convertButton.textContent = "Convert";

    updateConvertButtonState();
  }
}


amountInput.addEventListener("input", () => {
  errorElement.textContent = "";
  updateConvertButtonState();
});


fromCurrency.addEventListener("change", updateConvertButtonState);
toCurrency.addEventListener("change", updateConvertButtonState);

convertButton.addEventListener("click", convertCurrency);


updateConvertButtonState();
loadCurrencies();
