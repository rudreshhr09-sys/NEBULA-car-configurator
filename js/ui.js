import { State } from './state.js';
import { AudioSystem } from './audio.js';

// Setup Event Listeners for UI interaction
export function initUI() {
    const panels = document.querySelectorAll('.hud-panel');
    const priceDisplay = document.getElementById('price-display');
    const graphBars = document.querySelectorAll('.graph-bar');

    // 1. Reveal Animation (called after 3D intro)
    window.revealUI = () => {
        if (window.gsap) {
            gsap.to(panels, {
                opacity: 1,
                y: '-50%',
                duration: 1,
                stagger: 0.2,
                ease: "power2.out"
            });
        } else {
            panels.forEach(p => p.style.opacity = '1');
        }
    };

    // 2. Button Logic (Wheels, Armor)
    document.querySelectorAll('.hud-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const type = btn.dataset.type;
            const value = btn.dataset.value;

            // Visual Update
            if (type === 'wheels') {
                document.querySelectorAll(`[data-type="wheels"]`).forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                // State Update (Placeholder for real logic)
                State.store.config.wheels = value;
            } else if (type === 'toggle') {
                btn.classList.toggle('active');
                State.toggleSpoiler(); // Reusing spoiler toggle for armor test
            }
        });
    });

    // 3. Color Picker Logic
    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            State.setColor(btn.dataset.color);
        });
    });

    // 4. Subscribe to State Changes (Reactive UI)
    // 4. Subscribe to State Changes (Reactive UI)
    State.subscribe((prop, val) => {
        // Disabled: Price logic moved to main.js for dynamic calculation
        /*
        if (prop === 'price') {
            // Animate Price Count
            gsap.to({}, {
                duration: 0.5,
                onUpdate: function () {
                    const current = Math.round(this.progress() * (val - parseInt(priceDisplay.innerText.replace(/\D/g, ''))) + parseInt(priceDisplay.innerText.replace(/\D/g, '')));
                    // Basic interpolation would be better, but this is a simple visual hack
                },
                onComplete: () => {
                    priceDisplay.innerText = val.toLocaleString() + " CR";
                }
            });

            // Randomize graph bars for effect
            graphBars.forEach(bar => {
                bar.style.height = Math.random() * 80 + 20 + '%';
            });
        }
        */
    });

    // 5. Checkout Logic
    const modal = document.getElementById('checkout-modal');
    const btnCheckout = document.getElementById('btn-checkout');
    const btnCancel = document.getElementById('btn-cancel');
    const btnConfirm = document.getElementById('btn-confirm');

    // MOVED TO main.js for dynamic pricing integration
    /*
    btnCheckout.addEventListener('click', () => {
        // Populate Data
        document.getElementById('summary-wheels').innerText = State.store.config.wheels;
        document.getElementById('summary-color').innerText = State.store.config.color.replace('_', ' ');
        document.getElementById('summary-armor').innerText = State.store.config.armor ? "ACTIVE" : "OFF";
        document.getElementById('summary-total').innerText = State.store.currentPrice.toLocaleString() + " CR";

        // Show Modal
        modal.classList.add('active');
    });
    */

    btnCancel.addEventListener('click', () => {
        modal.classList.remove('active');
    });

    const audio = new AudioSystem();

    btnConfirm.addEventListener('click', () => {
        audio.playClick();
        btnConfirm.innerText = "PROCESSING TRANSACTION...";
        btnConfirm.disabled = true;
        btnConfirm.style.opacity = "0.7";
        btnCancel.style.display = "none";

        // Simulate Network Request
        setTimeout(() => {
            // Success State
            audio.playSuccess();

            const modalContent = document.querySelector('.modal-content');
            const authCode = Math.random().toString(36).substr(2, 12).toUpperCase().match(/.{1,4}/g).join('-');

            modalContent.innerHTML = `
                <div class="modal-header" style="color: #00ff88; text-shadow: 0 0 10px rgba(0,255,136,0.5);">PAYMENT AUTHORIZED</div>
                <div class="success-message" style="text-align: center; padding: 2rem 0;">
                    <div style="font-size: 3rem; margin-bottom: 1rem;">✅</div>
                    <div style="font-family: 'Orbitron', sans-serif; font-size: 1.2rem; margin-bottom: 0.5rem;">MANUFACTURING SEQUENCE INITIATED</div>
                    <div style="font-family: monospace; color: #888;">REF: ${authCode}</div>
                </div>
                <div class="modal-actions">
                    <button class="action-btn full-width" onclick="window.location.href='index.html'">RETURN TO HANGAR</button>
                </div>
            `;
        }, 2000);
    });
}
