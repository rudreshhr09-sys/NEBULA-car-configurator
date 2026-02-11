import * as THREE from 'three';
import { State } from './state.js';

export class Configurator {
    constructor(engine) {
        this.engine = engine;
        this.materials = {};

        this.init();
    }

    init() {
        // 1. Create Materials Library
        this.materials = {
            liquid_silver: new THREE.MeshStandardMaterial({
                color: 0xeeeeee, // Light Grey/Silver
                metalness: 1.0,  // Full Metal
                roughness: 0.35, // Satin finish to catch light on curves
                envMapIntensity: 1.0
            }),
            frozen_blue: new THREE.MeshStandardMaterial({
                color: 0xaaccff, // Icy Silver-Blue
                metalness: 1.0,
                roughness: 0.35, // Satin match to Silver
                envMapIntensity: 1.0
            }),
            satin_olive: new THREE.MeshStandardMaterial({
                color: 0x889977, // Titanium Olive
                metalness: 1.0,  // Full Metal
                roughness: 0.35, // Satin match
                envMapIntensity: 1.0
            }),
            volcanic_orange: new THREE.MeshStandardMaterial({
                color: 0xff4500, // Volcanic Orange
                emissive: 0x220500,
                metalness: 0.9,
                roughness: 0.2,
                envMapIntensity: 1.5,
                clearcoat: 1.0,
                clearcoatRoughness: 0.1
            })
        };

        // 2. Subscribe to State Changes
        State.subscribe((prop, val) => {
            if (prop === 'config') {
                this.update3D(val);
            }
        });
    }

    update3D(config) {
        if (!this.engine.activeObject) return;

        // A. Handle Color Change
        if (config.color && this.materials[config.color]) {
            const newMat = this.materials[config.color];

            // Traverse finding Body parts
            this.engine.activeObject.traverse((child) => {
                if (child.isMesh) {
                    const name = child.name;

                    // Specific Logic for Koenigsegg OBJ
                    // Body typically named "Body Koenigsegg..."
                    // Wheels named "FR_...", "FL_...", "RR_...", "RL_..."

                    const isWheel = name.startsWith('FR_') || name.startsWith('FL_') || name.startsWith('RR_') || name.startsWith('RL_');
                    const isBody = name.toLowerCase().includes('body');

                    if (isBody) {
                        child.material = newMat;
                        // Persist wireframe state if armor is on
                        child.material.wireframe = (config.armor === true);
                    }
                    // REMOVED: conflicting logic that forced wheels to black
                    // else if (isWheel) {
                    //     // Ensure wheels are black rubber/metal
                    //     child.material = this.materials.deep_space;
                    // }
                }
            });
        }

        // B. Handle Geometry (Wheels/Aero) - Gravity Float
        if (config.wheels) {
            if (config.wheels === 'gravity') {
                // Float mode
                if (window.gsap) gsap.to(this.engine.activeObject.position, { y: 2, duration: 1, ease: 'back.out(1.7)' });
            } else {
                // Ground mode
                if (window.gsap) gsap.to(this.engine.activeObject.position, { y: 0, duration: 1, ease: 'power2.out' });
            }
        }

        // C. Armor Toggle (Wireframe Mode)
        if (config.armor !== undefined) {
            const isArmor = config.armor;

            this.engine.activeObject.traverse((child) => {
                if (child.isMesh) {
                    if (child.material) {
                        child.material.wireframe = isArmor;
                        child.material.transparent = isArmor;
                        child.material.opacity = isArmor ? 0.5 : 1.0;
                    }
                }
            });
        }

        // D. Exhaust System (Visual Change)
        if (config.exhaust) {
            // Find exhaust geometry (assuming specific naming or fallback to rear parts)
            // Simulating material change for 'Titanium' vs 'Stock'
            const isTitanium = config.exhaust === 'titanium';
            const exhaustColor = isTitanium ? 0x8888ff : 0x333333; // Blue tint vs Dark Grey

            // Apply to potential exhaust parts
            // In a real model, we'd target 'exhaust_tip' or similar. 
            // For demo, we'll try to find small metallic parts at the rear or simulate it.
            // Placeholder: Log for now, real implementation needs model inspection.

        }
    }

    setExhaustType(type) {
        // Public method if needed
        this.update3D({ exhaust: type });
    }
}
