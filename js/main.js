import { NebulaEngine } from './engine.js';
import { initUI } from './ui.js';
import { Configurator } from './configurator.js';
import { AudioSystem } from './audio.js'; // Import Audio

// Initialize Audio
const audio = new AudioSystem();

// Initialize the 3D Engine
const container = document.getElementById('canvas-container');
const engine = new NebulaEngine(container);

// Initialize Logic Bridge
const configurator = new Configurator(engine);

// Initialize UI Logic
initUI();

// --- PRICING LOGIC ---
const PRICING = {
    base: 1500000,
    wheels: {
        silver: 0,
        gold: 50000,
        carbon: 30000
    },
    exhaust: {
        stock: 0,
        titanium: 40000
    },
    paint: {
        liquid_silver: 0,
        frozen_blue: 50000,
        satin_olive: 50000
    }
};

const currentConfig = {
    wheels: 'silver',
    exhaust: 'stock',
    paint: 'liquid_silver'
};

function updatePriceUI() {
    const total = PRICING.base +
        PRICING.wheels[currentConfig.wheels] +
        PRICING.exhaust[currentConfig.exhaust] +
        PRICING.paint[currentConfig.paint];

    // Format with commas
    const formatted = total.toLocaleString() + " CR";

    // Update Main Display
    const priceDisplay = document.getElementById('price-display');
    if (priceDisplay) priceDisplay.innerText = formatted;

    // Update Checkout Modal
    const summaryTotal = document.getElementById('summary-total');
    if (summaryTotal) summaryTotal.innerText = formatted;

    // Update Checkout Details (Live Preview)
    // document.getElementById('summary-wheels').innerText = currentConfig.wheels.toUpperCase();
    // document.getElementById('summary-color').innerText = currentConfig.paint.replace('_', ' ').toUpperCase();
}

// --- INTERACTION LOGIC ---
const modal = document.getElementById('checkout-modal');
const btnCheckout = document.getElementById('btn-checkout');

if (btnCheckout) {
    btnCheckout.addEventListener('click', () => {
        // Populate Data with Prices
        const wheelPrice = PRICING.wheels[currentConfig.wheels];
        const colorPrice = PRICING.paint[currentConfig.paint];
        const exhaustPrice = PRICING.exhaust[currentConfig.exhaust];

        // Wheels
        document.getElementById('summary-wheels').innerText = currentConfig.wheels.toUpperCase();
        document.getElementById('price-wheels').innerText = wheelPrice > 0 ? `+${wheelPrice.toLocaleString()} CR` : "INCLUDED";

        // Color
        document.getElementById('summary-color').innerText = currentConfig.paint.replace('_', ' ').toUpperCase();
        document.getElementById('price-color').innerText = colorPrice > 0 ? `+${colorPrice.toLocaleString()} CR` : "INCLUDED";

        // Exhaust
        document.getElementById('summary-exhaust').innerText = currentConfig.exhaust.toUpperCase();
        document.getElementById('price-exhaust').innerText = exhaustPrice > 0 ? `+${exhaustPrice.toLocaleString()} CR` : "INCLUDED";

        // Total
        const total = PRICING.base + wheelPrice + colorPrice + exhaustPrice;
        document.getElementById('summary-total').innerText = total.toLocaleString() + " CR";

        // Show Modal
        modal.classList.add('active');
    });
}
// Listen for specific UI clicks to trigger camera focus
// Listen for specific UI clicks to trigger camera focus & pricing
// Listen for specific UI clicks to trigger camera focus & pricing
document.querySelectorAll('.hud-btn').forEach(btn => {
    btn.addEventListener('mouseenter', () => audio.playHover()); // Hover Sound
    btn.addEventListener('click', (e) => {
        audio.playClick(); // Click Sound

        const type = btn.dataset.type;
        const val = btn.dataset.value;

        // Toggle active state visualization
        document.querySelectorAll(`.hud-btn[data-type="${type}"]`).forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        if (type === 'wheels') {
            engine.focusOn('wheels');
            engine.setWheelMaterial(val);
            currentConfig.wheels = val;
        } else if (type === 'exhaust') {
            engine.focusOn('rear');
            currentConfig.exhaust = val;
            // Trigger Configurator Update for Exhaust
            configurator.update3D({ exhaust: val });
        } else if (type === 'toggle' && val === 'armor') {
            engine.focusOn('default');
        }

        updatePriceUI();
    });
});

// Detect Color Picker Clicks (Paint) - Assuming color picker elements have specific class
// Detect Color Picker Clicks (Paint)
document.querySelectorAll('.color-btn').forEach(btn => {
    btn.addEventListener('mouseenter', () => audio.playHover());
    btn.addEventListener('click', (e) => {
        audio.playClick();

        const color = btn.dataset.color;
        currentConfig.paint = color;

        // Toggle Active State
        document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Trigger 3D Update
        configurator.update3D({ color: color });

        engine.focusOn('default');
        updatePriceUI();
    });
});

// Reset view when clicking outside strictly interacting elements (Optional polish)
// document.addEventListener('click', (e) => {
//    if(!e.target.closest('.hud-panel')) {
//        engine.focusOn('default');
//    }
// });

// Try to initialize, catch errors
try {
    engine.init();
} catch (e) {
    console.error("Critical Engine Failure:", e);
    document.querySelector('.loader-text').innerText = "SYSTEM ERROR: " + e.message;
    document.querySelector('.loader-bar').style.backgroundColor = "red";
}

// Simulate Loading Sequence (with Safety Timeout)
const loaderProgress = document.querySelector('.loader-progress');
const loadingScreen = document.getElementById('loading-screen');

let progress = 0;
const interval = setInterval(() => {
    progress += Math.random() * 8; // Faster loading
    if (progress > 100) progress = 100;

    if (loaderProgress) loaderProgress.style.width = `${progress}%`;

    if (progress === 100) {
        clearInterval(interval);
        setTimeout(() => {
            // Fade out loader
            if (loadingScreen) {
                loadingScreen.style.opacity = '0';
                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                    try {
                        engine.playIntro(); // Trigger camera entrance
                        if (window.revealUI) window.revealUI(); // Reveal HUD
                    } catch (e) { console.warn("Animation skipped", e); }
                }, 500);
            }
        }, 200);
    }
}, 50);

// Safety Timeout
setTimeout(() => {
    if (loadingScreen && loadingScreen.style.display !== 'none') {
        console.warn("Force closing loader due to timeout");
        loadingScreen.style.display = 'none';
        if (window.revealUI) window.revealUI();
    }
}, 5000);

// Window Resize Handler
window.addEventListener('resize', () => {
    if (engine && engine.onResize) engine.onResize();
});
