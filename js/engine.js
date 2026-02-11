import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { CAMERA_ZONES } from './camera_config.js';

export class NebulaEngine {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.activeObject = null;
        this.controls = null;
        this.clock = new THREE.Clock();
    }

    init() {
        // ... (lines 17-57 remain same)
        // 1. Setup Scene - HIGH CONTRAST AURA (White Floor, Dark Sky)
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x050505); // Deep Black Sky
        // Subtle Green Fog for depth, but starts further back so car is crisp
        this.scene.fog = new THREE.FogExp2(0x001100, 0.015);

        // 2. Setup Camera
        this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(
            CAMERA_ZONES.default.position.x,
            CAMERA_ZONES.default.position.y,
            CAMERA_ZONES.default.position.z
        );

        // 3. Setup Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        // High Exposure to make the car POP against the dark background
        this.renderer.toneMappingExposure = 1.8;
        this.container.appendChild(this.renderer.domElement);

        // 4. Studio Lighting System (High Visibility)

        // A. Key Light - Intense White Spotlight
        const keyLight = new THREE.SpotLight(0xffffff, 200); // Very Bright
        keyLight.position.set(15, 25, 15);
        keyLight.angle = Math.PI / 6;
        keyLight.penumbra = 0.3;
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.width = 2048;
        keyLight.shadow.mapSize.height = 2048;
        keyLight.shadow.radius = 4;
        this.scene.add(keyLight);

        // B. Fill Light - Soft White from opposite side
        const fillLight = new THREE.PointLight(0xffffff, 80);
        fillLight.position.set(-10, 10, 10);
        this.scene.add(fillLight);

        // C. Rim Light - Clean White Outline (Replaced Green Aura)
        const rimLight = new THREE.SpotLight(0xffffff, 80); // Pure White
        rimLight.position.set(0, 5, -15);
        rimLight.lookAt(0, 0, 0);
        rimLight.angle = Math.PI / 3;
        rimLight.penumbra = 0.5;
        this.scene.add(rimLight);

        // D. Top Light - Generic White for general visibility
        const topLight = new THREE.DirectionalLight(0xffffff, 0.5);
        topLight.position.set(0, 20, 0);
        this.scene.add(topLight);

        // 5. Studio Floor (Glossy White - The "Pop")
        const floorGeo = new THREE.PlaneGeometry(200, 200);
        const floorMat = new THREE.MeshStandardMaterial({
            color: 0xffffff, // Pure White
            metalness: 0.1,  // Slight sheen
            roughness: 0.05, // Very Glossy/Polished
            envMapIntensity: 1.0
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = 0;
        floor.receiveShadow = true;
        this.scene.add(floor);

        // 6. Particle System (Twinkling Dots)
        const particlesGeo = new THREE.BufferGeometry();
        const particleCount = 200;
        const posArray = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount * 3; i++) {
            // Random spread around the car area
            posArray[i] = (Math.random() - 0.5) * 40;
        }

        particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
        const particlesMat = new THREE.PointsMaterial({
            size: 0.05,
            color: 0x00ff88, // Green tint
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });

        this.particleSystem = new THREE.Points(particlesGeo, particlesMat);
        this.scene.add(this.particleSystem);

        // Animate Particles
        this.onBeforeRender = () => {
            if (this.particleSystem) {
                this.particleSystem.rotation.y += 0.001; // Slow spin
                // Twinkle effect could be added here in shader, simple rotation for now
            }
        };

        // Grid (Optional - Removed for cleaner studio look, or make it very subtle)
        // const gridHelper = new THREE.GridHelper(50, 50, 0x333333, 0x111111);
        // this.scene.add(gridHelper);

        // 6. Load Model
        this.loadModel();

        // 7. Controls
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 3.5; // Don't clip inside
        this.controls.maxDistance = 9.5; // Prevent zooming out too far
        this.controls.maxPolarAngle = Math.PI / 2 - 0.05; // Prevent going below ground

        // 8. Loop
        this.animate();
    }

    loadModel() {
        // ... (lines 71-129 remain same)
        const loader = new OBJLoader();
        const debugConsole = document.getElementById('debug-console');

        loader.load(
            'assets/uploads_files_2792345_Koenigsegg.obj',
            (obj) => {
                this.activeObject = obj;

                // Auto-Center & Scale
                const box = new THREE.Box3().setFromObject(obj);
                const center = box.getCenter(new THREE.Vector3());
                const size = box.getSize(new THREE.Vector3());

                const maxDim = Math.max(size.x, size.y, size.z);
                const scale = 5 / maxDim; // Scale to fit a 5-unit box

                obj.scale.setScalar(scale);
                obj.position.sub(center.multiplyScalar(scale)); // Center it
                obj.position.y = 0; // Sit on grid

                // Apply Default Material (Silver)
                const silverMaterial = new THREE.MeshStandardMaterial({
                    color: 0xaaaaaa, metalness: 0.9, roughness: 0.2
                });

                // Analyze Parts and Apply Material
                let partNames = "<b>PARTS FOUND:</b><br>";
                this.wheelMeshes = [];

                // Wheel & Glass Material Definitions
                this.materials = {
                    silver: new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: 0.9, roughness: 0.2 }),
                    gold: new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.8, roughness: 0.2 }),
                    carbon: new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.5, roughness: 0.8 }),
                    // FIXED: Ensure this matches one of the selectable options exactly
                    body: new THREE.MeshStandardMaterial({
                        color: 0xeeeeee, // Liquid Silver default
                        metalness: 1.0,
                        roughness: 0.35,
                        envMapIntensity: 1.0
                    }),
                    glass: new THREE.MeshPhysicalMaterial({
                        color: 0x000000,
                        metalness: 1.0, // Maximum reflection
                        roughness: 0.0,
                        transmission: 0.05, // 5% opacity (Limo Tint)
                        transparent: true
                    })
                };

                obj.traverse((child) => {
                    if (child.isMesh) {
                        const name = child.name;
                        const lowerName = name.toLowerCase();

                        // Check for wheels
                        if (name.startsWith('FR_') || name.startsWith('FL_') || name.startsWith('RL_') || name.startsWith('RR_')) {
                            this.wheelMeshes.push(child);
                            child.material = this.materials.silver;

                        }
                        // Check for Glass
                        else if (lowerName.includes('glass') || lowerName.includes('window') || lowerName.includes('windshield')) {
                            child.material = this.materials.glass;

                        }
                        // Default to Body
                        else {
                            // FIXED: Explicitly assign the body material
                            child.material = this.materials.body;
                        }

                        child.castShadow = true;
                        child.receiveShadow = true;
                        partNames += `• ${child.name}<br>`;
                    }
                });



                // Keep debug console for now as it looks cool/techy
                // Keep debug console for now as it looks cool/techy
                /*
                if (debugConsole) {
                    debugConsole.style.display = 'block';
                    debugConsole.innerHTML = partNames;
                }
                */

                this.scene.add(obj);

                // initial spin
                if (window.gsap) {
                    gsap.from(obj.rotation, { y: Math.PI * 2, duration: 2, ease: "power2.out" });
                }
            },
            (xhr) => {
                const percent = (xhr.loaded / xhr.total * 100);

            },
            (error) => {
                console.error("Error loading model:", error);
                if (debugConsole) debugConsole.innerHTML += `<br>[ERROR] Failed to load 3D Model: ${error.message}`;
            }
        );
    }

    setWheelMaterial(type) {
        if (!this.materials[type]) return;
        this.wheelMeshes.forEach(mesh => {
            mesh.material = this.materials[type];
        });
    }

    playIntro() {
        if (!this.camera) return;
        // Cinematic Camera Sweep
        this.focusOn('default', 3);
    }

    focusOn(zoneName, duration = 2.5) {
        if (!this.camera || !this.controls) return;

        // Dynamic Duration Logic
        // If moving TO 'rear' or FROM 'rear', increase duration because the distance is greater
        if (zoneName === 'rear' || this.currentZone === 'rear') {
            duration = 3.5;
        }

        // Track current zone
        this.currentZone = zoneName;

        const zone = CAMERA_ZONES[zoneName] || CAMERA_ZONES.default;

        if (window.gsap) {
            // Animate Position
            gsap.to(this.camera.position, {
                x: zone.position.x,
                y: zone.position.y,
                z: zone.position.z,
                duration: duration,
                ease: "power3.inOut" // Smoother, heavier feel
            });

            // Animate Controls Target (where the camera looks)
            gsap.to(this.controls.target, {
                x: zone.target.x,
                y: zone.target.y,
                z: zone.target.z,
                duration: duration,
                ease: "power3.inOut"
            });
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const delta = this.clock.getDelta();

        // Animate Particles
        if (this.particleSystem) {
            this.particleSystem.rotation.y += 0.0005; // Slow ambient spin
            this.particleSystem.rotation.x += 0.0002;
        }

        if (this.controls) this.controls.update();
        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }

    onResize() {
        if (this.camera && this.renderer) {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        }
    }
}
