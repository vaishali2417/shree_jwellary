// ==========================================
// GOLD CALCULATOR - MANUAL GOLD RATE
// ==========================================

// Daily gold rates: INR per gram
// Roz sirf yahan rate change karna hai.
const goldRates = {
    24: 12500,
    22: 11458,
    18: 9375
};

const currency = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});

function formatMoney(value) {
    return currency.format(Number(value) || 0);
}

function getGoldRate(purity) {
    return goldRates[Number(purity)] || 0;
}

function getValue(id) {
    const element = document.getElementById(id);
    return element ? Number(element.value) || 0 : 0;
}

function setText(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

// ==========================================
// DISPLAY DAILY GOLD RATES
// ==========================================

function showGoldRates() {
    setText("rate24", formatMoney(goldRates[24]) + " / g");
    setText("rate22", formatMoney(goldRates[22]) + " / g");
    setText("rate18", formatMoney(goldRates[18]) + " / g");

    setText("rateStatus", "Daily Gold Rate");

    const today = new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    setText("rateUpdated", "Date: " + today);
}

// ==========================================
// SELL GOLD CALCULATOR
// ==========================================

function calculateSellGold() {
    const purity = getValue("sellPurity");
    const weight = Math.max(0, getValue("sellWeight"));
    const stoneWeight = Math.max(0, getValue("stoneWeight"));
    const deductionPercent = Math.min(
        100,
        Math.max(0, getValue("sellDeduction"))
    );

    if (stoneWeight > weight) {
        alert("Stone weight total weight se zyada nahi ho sakta.");
        return;
    }

    const rate = getGoldRate(purity);

    // Remove stone weight
    const netWeight = weight - stoneWeight;

    // Gold value before deduction
    const grossValue = netWeight * rate;

    // Deduction in rupees
    const deductionAmount = grossValue * deductionPercent / 100;

    // Final selling amount
    const finalAmount = grossValue - deductionAmount;

    setText("netGoldWeight", netWeight.toFixed(2) + " g");
    setText("sellGoldRate", formatMoney(rate));
    setText("sellGrossValue", formatMoney(grossValue));
    setText("sellDeductionAmount", formatMoney(deductionAmount));
    setText("sellAmount", formatMoney(finalAmount));
}

// ==========================================
// BUY GOLD CALCULATOR
// ==========================================

function calculateBuyGold() {
    const purity = getValue("buyPurity");
    const weight = Math.max(0, getValue("buyWeight"));
    const making = Math.max(0, getValue("makingCharges"));
    const wastage = Math.max(0, getValue("wastage"));
    const stone = Math.max(0, getValue("stoneCharges"));
    const gstPercent = Math.max(0, getValue("gst"));

    const makingType = document.getElementById("makingType");
    const type = makingType ? makingType.value : "percent";

    const rate = getGoldRate(purity);

    // Gold value
    const goldValue = weight * rate;

    // Making charges: percentage or per gram
    let makingAmount = 0;

    if (["perGram", "per-gram", "pergram", "per_gram", "flat"].includes(type)) {
        makingAmount = making * weight;
    } else if (type === "fixed") {
        makingAmount = making;
    } else {
        makingAmount = goldValue * making / 100;
    }

    // Wastage as percentage of gold value
    const wastageAmount = goldValue * wastage / 100;

    // Subtotal and GST
    const subtotal = goldValue + makingAmount + wastageAmount + stone;
    const gstAmount = subtotal * gstPercent / 100;

    // Final purchase amount
    const total = subtotal + gstAmount;

    setText("buyGoldValue", formatMoney(goldValue));
    setText("makingAmount", formatMoney(makingAmount));
    setText("wastageAmount", formatMoney(wastageAmount));
    setText("buyStoneAmount", formatMoney(stone));
    setText("buySubtotal", formatMoney(subtotal));
    setText("gstAmount", formatMoney(gstAmount));
    setText("buyAmount", formatMoney(total));
}

// ==========================================
// INITIALIZE CALCULATOR
// ==========================================

document.addEventListener("DOMContentLoaded", function () {
    showGoldRates();

    const sellButton = document.getElementById("calculateSell");
    const buyButton = document.getElementById("calculateBuy");

    if (sellButton) {
        sellButton.addEventListener("click", function (event) {
            event.preventDefault();
            calculateSellGold();
        });
    }

    if (buyButton) {
        buyButton.addEventListener("click", function (event) {
            event.preventDefault();
            calculateBuyGold();
        });
    }
});