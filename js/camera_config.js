export const CAMERA_ZONES = {
    default: {
        position: { x: 4.5, y: 3.5, z: 8 }, // Closer 3/4 View
        target: { x: 0, y: 0.5, z: 0 }
    },
    wheels: {
        position: { x: 3, y: 0.5, z: 2 }, // Low, side angle
        target: { x: 0, y: 0, z: 1 } // Look at front wheel area
    },
    rear: {
        position: { x: -3, y: 1, z: -5 }, // Rear 3/4 view (Flipped Z)
        target: { x: 0, y: 0.5, z: -2 } // Look at exhaust area
    },
    hood: {
        position: { x: 2, y: 3, z: 2 }, // Top-down front view
        target: { x: 0, y: 0.5, z: 1 }
    }
};
