
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

const API_KEY = process.env.GOLDPRICE_API_KEY;

// Gold conversion: one troy ounce = 31.1034768 grams
const TROY_OUNCE_GRAMS = 31.1034768;

let cachedRate = null;
let lastFetch = 0;

const CACHE_DURATION = 5 * 60 * 1000;


// ==========================================
// GOLD RATE API
// ==========================================

app.get("/api/gold-rate", async (req, res) => {

    try {

        // Return cached rate if still fresh
        if (
            cachedRate &&
            Date.now() - lastFetch < CACHE_DURATION
        ) {

            return res.json(cachedRate);

        }

        const headers = {};

        if (API_KEY) {
            headers.Authorization = `Bearer ${API_KEY}`;
        }

        const response = await fetch(
            "https://api.goldprice.dev/v1/prices?symbol=XAU-INR-SPOT",
            { headers, signal: AbortSignal.timeout(10000) }
        );

       if (!response.ok) {
    const errorText = await response.text();

    console.error("API Status:", response.status);
    console.error("API Response:", errorText);

    throw new Error(`Gold API failed: ${response.status}`);
}

        const data = await response.json();

        const gold = data.symbols?.find(
            item =>
                item.symbol === "XAU" &&
                item.quote_currency === "INR" &&
                item.contract_type === "spot"
        );

        if (
            !gold ||
            gold.is_stale ||
            !Number.isFinite(Number(gold.price))
        ) {
            throw new Error("Gold rate is unavailable or stale");
        }

        // Convert API price to INR per gram
        let pricePerGram;

        if (gold.unit === "troy_ounce") {

            pricePerGram =
                Number(gold.price) / TROY_OUNCE_GRAMS;

        } else if (gold.unit === "gram") {

            pricePerGram = Number(gold.price);

        } else {

            throw new Error("Unsupported gold price unit");

        }

        const result = {

            currency: "INR",

            price24kPerGram: pricePerGram,

            price22kPerGram: pricePerGram * (22 / 24),

            price20kPerGram: pricePerGram * (20 / 24),

            price18kPerGram: pricePerGram * (18 / 24),

            updatedAt: gold.computed_at,

            delayedMinutes: data.delayed_minutes || 0

        };

        cachedRate = result;

        lastFetch = Date.now();

        res.json(result);

    } catch (error) {

        console.error("Gold Rate Error:", error.message);

        // Do not silently display an old or fabricated rate.
        res.status(503).json({

            error: "Gold rate temporarily unavailable"

        });

    }

});


app.listen(PORT, () => {

    console.log(`Gold API server running on port ${PORT}`);

});
