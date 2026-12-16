
// ==========================================
// GOLD CALCULATOR
// ==========================================

let goldRate24 = 0;

const API_URL = "http://localhost:3000/api/gold-rate";
const currency = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
});

function formatMoney(value) {
    return currency.format(value || 0);
}


// ==========================================
// FETCH GOLD RATE FROM BACKEND
// ==========================================


async function fetchGoldRate() {

    const status = document.getElementById("rateStatus");
    const updated = document.getElementById("rateUpdated");

    try {

        status.textContent = "Updating...";
        status.classList.remove("error");

        const response = await fetch(API_URL, {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("API Error: " + response.status);
        }

        const data = await response.json();

        console.log("Gold Rate API Data:", data);

        if (!data.price24kPerGram || data.price24kPerGram <= 0) {
            throw new Error("Invalid gold rate received");
        }

        goldRate24 = Number(data.price24kPerGram);

        document.getElementById("rate24").textContent =
            formatMoney(data.price24kPerGram);

        document.getElementById("rate22").textContent =
            formatMoney(data.price22kPerGram);

        document.getElementById("rate18").textContent =
            formatMoney(data.price18kPerGram);

        status.textContent = "Rate Available";

        updated.textContent =
            "Updated: " +
            new Date(data.updatedAt).toLocaleString("en-IN") +
            (data.delayedMinutes
                ? " | " + data.delayedMinutes + " min delayed"
                : "");

        calculateSell();
        calculateBuy();

    } catch (error) {

        console.error("Gold Rate Error:", error);

        status.textContent = "Rate Unavailable";
        status.classList.add("error");

        updated.textContent = "Unable to load gold rate.";

    }
}



// ==========================================
// PURITY RATE CALCULATION
// ==========================================

function getPurityRate(karat) {

    return goldRate24 * (Number(karat) / 24);

}


function updateRateDisplay() {

    document.getElementById("rate24").textContent =
        formatMoney(getPurityRate(24));

    document.getElementById("rate22").textContent =
        formatMoney(getPurityRate(22));

    document.getElementById("rate18").textContent =
        formatMoney(getPurityRate(18));

}


// ==========================================
// CALCULATOR TABS
// ==========================================

const tabs = document.querySelectorAll(".calc-tab");

tabs.forEach(tab => {

    tab.addEventListener("click", function () {

        tabs.forEach(item => item.classList.remove("active"));

        document.querySelectorAll(".calculator-content")
            .forEach(content => content.classList.remove("active"));

        this.classList.add("active");

        const selected = this.dataset.tab;

        document.getElementById(
            selected === "sell" ? "sellCalculator" : "buyCalculator"
        ).classList.add("active");

    });

});


// ==========================================
// OLD GOLD SELL CALCULATOR
// ==========================================

function calculateSell() {

    const weight = Number(
        document.getElementById("sellWeight").value
    );

    const stoneWeight = Number(
        document.getElementById("stoneWeight").value
    );

    const purity = Number(
        document.getElementById("sellPurity").value
    );

    const deduction = Number(
        document.getElementById("sellDeduction").value
    );

    if (
        !goldRate24 ||
        !Number.isFinite(weight) ||
        !Number.isFinite(stoneWeight) ||
        !Number.isFinite(deduction) ||
        weight <= 0 ||
        stoneWeight < 0 ||
        stoneWeight >= weight ||
        deduction < 0 ||
        deduction > 100
    ) {

        alert("Please enter valid gold weight, stone weight and deduction.");
        return;

    }

    const netWeight = weight - stoneWeight;

    const rate = getPurityRate(purity);

    const goldValue = netWeight * rate;

    const deductionAmount =
        goldValue * deduction / 100;

    const finalValue =
        goldValue - deductionAmount;

    document.getElementById("netGoldWeight").textContent =
        netWeight.toFixed(3) + " g";

    document.getElementById("sellGoldRate").textContent =
        formatMoney(rate) + " / g";

    document.getElementById("sellGrossValue").textContent =
        formatMoney(goldValue);

    document.getElementById("sellDeductionAmount").textContent =
        formatMoney(deductionAmount);

    document.getElementById("sellAmount").textContent =
        formatMoney(finalValue);

    document.getElementById("sellResult").classList.add("show");

}


document.getElementById("calculateSell")
    .addEventListener("click", calculateSell);


// ==========================================
// NEW JEWELLERY PRICE CALCULATOR
// ==========================================

function calculateBuy() {

    const weight = Number(
        document.getElementById("buyWeight").value
    );

    const purity = Number(
        document.getElementById("buyPurity").value
    );

    const making = Number(
        document.getElementById("makingCharges").value
    );

    const makingType =
        document.getElementById("makingType").value;

    const wastage = Number(
        document.getElementById("wastage").value
    );

    const stone = Number(
        document.getElementById("stoneCharges").value
    );

    const gst = Number(
        document.getElementById("gst").value
    );

    if (
        !goldRate24 ||
        !Number.isFinite(weight) ||
        !Number.isFinite(making) ||
        !Number.isFinite(wastage) ||
        !Number.isFinite(stone) ||
        !Number.isFinite(gst) ||
        weight <= 0 ||
        making < 0 ||
        wastage < 0 ||
        stone < 0 ||
        gst < 0
    ) {

        alert("Please enter valid jewellery details.");
        return;

    }

    const goldRate = getPurityRate(purity);

    const goldValue = weight * goldRate;

    // Making charges
    let makingAmount = 0;

    if (makingType === "gram") {

        makingAmount = weight * making;

    } else {

        makingAmount = goldValue * making / 100;

    }

    // Wastage
    const wastageAmount =
        goldValue * wastage / 100;

    // Subtotal
    const subtotal =
        goldValue +
        makingAmount +
        wastageAmount +
        stone;

    // GST
    const gstAmount =
        subtotal * gst / 100;

    // Final price
    const finalAmount =
        subtotal + gstAmount;


    document.getElementById("buyGoldValue").textContent =
        formatMoney(goldValue);

    document.getElementById("makingAmount").textContent =
        formatMoney(makingAmount);

    document.getElementById("wastageAmount").textContent =
        formatMoney(wastageAmount);

    document.getElementById("buyStoneAmount").textContent =
        formatMoney(stone);

    document.getElementById("buySubtotal").textContent =
        formatMoney(subtotal);

    document.getElementById("gstAmount").textContent =
        formatMoney(gstAmount);

    document.getElementById("buyAmount").textContent =
        formatMoney(finalAmount);

    document.getElementById("buyResult").classList.add("show");

}


document.getElementById("calculateBuy")
    .addEventListener("click", calculateBuy);


// ==========================================
// REFRESH GOLD RATE EVERY 5 MINUTES
// ==========================================

fetchGoldRate();

setInterval(fetchGoldRate, 5 * 60 * 1000);
