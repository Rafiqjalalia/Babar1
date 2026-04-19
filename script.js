/**
 * Babar Solar Advanced Calculator Logic
 */

// Define wattage for appliances
const solarVariables = {
    pricePerKw: 125000,      // Hybrid System price per kW

    // Cooling
    wattsPerAC15: 1500,      // Inverter AC 1.5 Ton
    wattsPerAC10: 1000,      // Inverter AC 1 Ton
    wattsPerCooler: 400,     // Room Cooler
    wattsPerFan: 80,         // Ceiling Fan

    // Kitchen & Motor
    wattsPerFridge: 300,     // Refrigerator
    wattsPerFreezer: 350,    // Deep Freezer
    wattsPerPump: 800,       // 1 HP Water Pump
    wattsPerMachine: 400,    // Washing Machine

    // Electronics
    wattsPerLights: 15,      // LED Bulb (Average)
    wattsPerTV: 100,         // LED TV
    wattsPerIron: 1000,      // Iron
    wattsPerPC: 150          // PC/Laptop
};

// Application State
const state = {
    ac15: 0,
    ac10: 0,
    cooler: 0,
    fans: 0,
    fridge: 0,
    freezer: 0,
    pump: 0,
    machine: 0,
    lights: 0,
    tv: 0,
    iron: 0,
    pc: 0
};

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(amount);
}

// Update counters
function updateAppliance(type, change) {
    let newValue = state[type] + change;
    if (newValue < 0) newValue = 0;

    state[type] = newValue;
    document.getElementById(`qty-${type}`).innerText = state[type];

    calculateEstimate();
}

// Calculate Estimation
function calculateEstimate() {
    let totalWatts = 0;
    totalWatts += state.ac15 * solarVariables.wattsPerAC15;
    totalWatts += state.ac10 * solarVariables.wattsPerAC10;
    totalWatts += state.cooler * solarVariables.wattsPerCooler;
    totalWatts += state.fans * solarVariables.wattsPerFan;

    totalWatts += state.fridge * solarVariables.wattsPerFridge;
    totalWatts += state.freezer * solarVariables.wattsPerFreezer;
    totalWatts += state.pump * solarVariables.wattsPerPump;
    totalWatts += state.machine * solarVariables.wattsPerMachine;

    totalWatts += state.lights * solarVariables.wattsPerLights;
    totalWatts += state.tv * solarVariables.wattsPerTV;
    totalWatts += state.iron * solarVariables.wattsPerIron;
    totalWatts += state.pc * solarVariables.wattsPerPC;

    // Display total load
    document.getElementById('est-load').innerText = `${totalWatts} Watts`;

    // Convert to kW with a small buffer for safety (1.2x continuous load factor)
    // Normally AC motors have surge, so buffer is good.
    let requiredKw = Math.ceil((totalWatts * 1.25) / 1000);

    // Minimum system size
    if (requiredKw === 0 && totalWatts > 0) {
        requiredKw = 3;
    }

    if (totalWatts === 0) {
        requiredKw = 0;
    }

    // Standardize system sizes (3kW, 5kW, 6kW, 8kW, 10kW, 12kW, 15kW, 20kW)
    let recommendedSystem = 0;
    if (requiredKw > 0 && requiredKw <= 3) recommendedSystem = 3;
    else if (requiredKw > 3 && requiredKw <= 5) recommendedSystem = 5;
    else if (requiredKw > 5 && requiredKw <= 6) recommendedSystem = 6;
    else if (requiredKw > 6 && requiredKw <= 8) recommendedSystem = 8;
    else if (requiredKw > 8 && requiredKw <= 10) recommendedSystem = 10;
    else if (requiredKw > 10 && requiredKw <= 12) recommendedSystem = 12;
    else if (requiredKw > 12 && requiredKw <= 15) recommendedSystem = 15;
    else if (requiredKw > 15) recommendedSystem = requiredKw + (requiredKw % 5 === 0 ? 0 : 5 - (requiredKw % 5)); // round up to nearest 5

    // Price calculation
    const estimatedPrice = recommendedSystem * solarVariables.pricePerKw;

    // Update UI
    if (recommendedSystem == 0) {
        document.getElementById('est-system').innerText = `0 kW Hybrid`;
    } else {
        document.getElementById('est-system').innerText = `${recommendedSystem} kW Hybrid`;
    }
    document.getElementById('est-price').innerText = `Rs. ${formatCurrency(estimatedPrice)}`;

    // Update WhatsApp Integration
    updateWhatsappLink(totalWatts, recommendedSystem, formatCurrency(estimatedPrice));
}

function updateWhatsappLink(load, systemSize, priceObj) {
    const phoneNumber = "923244442211";
    let text = `Salam, mene website par calculator use kiya hai aur mujhe quote chahiye.`;

    if (systemSize > 0) {
        text += `\nMeray appliances k hisaab se mera estimate load *${load} Watts* ban raha hai, jiske lye *${systemSize}kW System* tasweez kiya gaya hai (Estimate: Rs. ${priceObj}). Mujhe mazeed details share karen.`;
    }

    const waLink = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(text)}`;
    document.getElementById('calc-whatsapp-btn').href = waLink;
}

// Initial calculation
calculateEstimate();
