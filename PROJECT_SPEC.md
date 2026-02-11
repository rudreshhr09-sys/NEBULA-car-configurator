# NEBULA | Future Configurator - Project Specification

## 1. Project Overview
**NEBULA** is a high-fidelity, real-time 3D product configurator built for the premium automotive sector. It demonstrates the ability to blend cinematic visual design with complex technical implementation, targeting high-end clients in the luxury and tech industries.

## 2. Core Technology Stack
*   **3D Engine**: Three.js (WebGL 2.0)
*   **Animation**: GSAP (GreenSock Animation Platform) for smooth camera and UI transitions.
*   **Post-Processing**: ACES Filmic Tone Mapping for cinematic color grading.
*   **Directives**: Custom raycasting for part interaction.

## 3. Visual Design System: "High-Contrast Aura"
The visual identity was rigorously iterated to achieve a specific "Tech-Noir" aesthetic.

### A. Studio Environment
*   **Floor**: High-Gloss White (`#FFFFFF`, Roughness: 0.05). Acts as a massive reflector, bouncing light up onto the car's undercarriage to fill shadows.
*   **Background**: Deep Space Black (`#050505`) with a custom volumetric fog (`FogExp2`, Density: 0.015) to create infinite depth without obscuring the subject.
*   **Particle System**: A subtle, rotating field of "data particles" (Green/Cyan) that adds life to the void without distracting from the car.

### B. Lighting Setup (Cinematic)
*   **Key Light**: Intense White Spotlight (Intensity: 200, Angle: 30°) simulating a high-end photography strobe.
*   **Fill Light**: Soft Cool White (Intensity: 80) to lift shadows on the dark side.
*   **Rim Light**: **Crisp White** (Intensity: 80, Back-left) specifically placed to separate the car's silhouette from the dark background.
    *   *Note: Originally Green, refined to White for a cleaner, more surgical look.*
*   **Top Light**: Broad softbox (Directional) to highlight the roof and hood lines.

### C. Typography
*   **Headlines**: `Outfit` (Google Fonts) - A geometric, premium sans-serif used for headers and brand elements.
*   **Body/UI**: `Manrope` (Google Fonts) - A highly legible, humanist sans-serif for technical specs and buttons.
*   *Design Choice*: Moved away from "gamer" fonts (Orbitron) to "luxury" fonts to elevate the perceived value.

## 4. Features & Functionality

### A. Interactive Configuration
*   **Nano-Paint System**:
    *   **Liquid Silver**: The default, highly metallic shader representing a raw machined look.
    *   **Frozen Blue**: A matte-metallic finish with subsurface scattering simulation.
    *   **Titanium Olive**: A complex, earthy tone with high roughness.
    *   *Note: "Volcanic Orange" was prototyped but reverted to maintain the "Clean Lab" aesthetic.*
*   **Wheel Selection**: Instantly swaps geometry and materials between Silver, Gold, and Carbon Fiber options.
*   **Exhaust System**: Toggles between Stock (Chrome) and Titanium (Burnt Blue Tip) variants.

### B. Dynamic Camera System
*   **Initial View**: Calibrated to a "Closer 3/4" angle (`x:4.5, y:3.5, z:8`) to fill the frame immediately.
*   **Constraints**:
    *   `minDistance`: Locked to prevent clipping into the model.
    *   `maxDistance`: **Locked at 9.5**. Users cannot zoom out into the void; they are forced to stay engaged with the product.
*   **Smooth Transitions**: Clicking any part triggers a GSAP animation to the optimal viewing angle for that component.

### C. Audio Feedback (Sound Design)
*   **Hover**: A subtle high-frequency "chirp" for UI interaction.
*   **Click**: A satisfying mechanical "thud" for confirmation.
*   **Woosh**: A pneumatic air sound plays during camera movements, enhancing the feeling of speed and mechanics.

### D. UI Layout (HUD)
*   **Edge-Aligned**:
    *   **Config Panel (Left)**: Pushed to `left: 2rem`, `top: 70%`.
    *   **Spec Panel (Right)**: Pushed to `right: 2rem`, `top: 60%`.
*   **Purpose**: Clears the entire center stage (`viewing frustum`) so the car is never obstructed by interface elements.

## 5. Technical Optimizations
*   **Asset Loading**: Asynchronous model loading with a custom GSAP-animated preloader.
*   **Geometry**: Instanced mesh rendering for wheels to reduce draw calls.
*   **Shadows**: PCF Soft Shadows with high map resolution (2048x2048) for crisp but realistic ground contact.

## 6. Deployment
*   **Structure**: Pure static build (HTML/JS/CSS) ready for edge deployment (Vercel/Netlify).
*   **Version Control**: Git-enabled with clean commit history.
