// The "Brain" of the Configurator
// Uses a Proxy to intercept changes and trigger UI updates automatically.

const initialState = {
    // Current Configuration
    config: {
        color: 'neon_cyan', // neon_cyan, cyber_red, deep_space
        wheels: 'standard', // standard, aero, gravity
        spoiler: false,
        armor: false
    },

    // Pricing (Base + Addons)
    basePrice: 50000,
    currentPrice: 50000,

    // Status
    isLoading: true,
    isRotating: true
};

// Price Catalog
const PRICES = {
    options: {
        color: {
            neon_cyan: 0,
            cyber_red: 500,
            deep_space: 1200
        },
        wheels: {
            standard: 0,
            aero: 2500,
            gravity: 5000
        },
        spoiler: 1500,
        armor: 3000
    }
};

class StateManager {
    constructor() {
        this.listeners = [];

        // The Reactive State
        this.store = new Proxy(initialState, {
            set: (target, property, value) => {
                target[property] = value;

                // If config changed, recalculate price
                if (property === 'config') {
                    this.calculatePrice();
                }

                // Notify listeners
                this.notify(property, value);
                return true;
            }
        });
    }

    calculatePrice() {
        let total = this.store.basePrice;
        const c = this.store.config;

        total += PRICES.options.color[c.color] || 0;
        total += PRICES.options.wheels[c.wheels] || 0;
        if (c.spoiler) total += PRICES.options.spoiler;
        if (c.armor) total += PRICES.options.armor;

        this.store.currentPrice = total;
        this.notify('price', total);
    }

    subscribe(callback) {
        this.listeners.push(callback);
    }

    notify(property, value) {
        this.listeners.forEach(cb => cb(property, value));
    }

    // Actions
    setColor(colorId) {
        this.store.config = { ...this.store.config, color: colorId };
    }

    toggleSpoiler() {
        const current = this.store.config.spoiler;
        this.store.config = { ...this.store.config, spoiler: !current };
    }
}

export const State = new StateManager();
