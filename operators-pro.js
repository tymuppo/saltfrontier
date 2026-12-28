
(() => {
'use strict';

// ============================================================
// SALT FRONTIER — OPERATORS PRO
// Three.js r128
// Independent character rendering and animation module
// ============================================================

if (typeof THREE === 'undefined') {
    console.error('[OPERATORS PRO] Three.js is not loaded.');
    return;
}

const PI = Math.PI;
const TAU = PI * 2;

const CONFIG = {
    height: 1.8,
    walkSpeed: 10.5,
    crouchHeight: 0.68,
    fallSpeed: 4.5,
    pitchLimit: 1.15,
    bombBlinkSpeed: 4,
    detail: 12
};

const cache = {
    materials: {},
    textures: {},
    weapons: {}
};

const rigs = new Map();

let lastTime = performance.now();
let bombTime = 0;
let animationTime = 0;

// ============================================================
// MATERIALS
// ============================================================

function material(color, options = {}) {
    return new THREE.MeshStandardMaterial({
        color,
        roughness: 0.85,
        metalness: 0,
        ...options
    });
}

function getMaterial(name, color, options = {}) {
    if (!cache.materials[name]) {
        cache.materials[name] = material(color, options);
    }
    return cache.materials[name];
}

const MAT = {
    amber: getMaterial('amber', 0x9a8752),
    amberDark: getMaterial('amberDark', 0x4c4930),
    amberLight: getMaterial('amberLight', 0xb5a477),
    azure: getMaterial('azure', 0x263a50),
    azureDark: getMaterial('azureDark', 0x151e2a),
    azureLight: getMaterial('azureLight', 0x46576b),
    black: getMaterial('black', 0x101519),
    rubber: getMaterial('rubber', 0x171a1b),
    steel: getMaterial('steel', 0x303a40, {
        metalness: 0.8,
        roughness: 0.32
    }),
    darkSteel: getMaterial('darkSteel', 0x171d21, {
        metalness: 0.65,
        roughness: 0.4
    }),
    glass: getMaterial('glass', 0x263d4d, {
        metalness: 0.4,
        roughness: 0.12,
        transparent: true,
        opacity: 0.48
    }),
    skin: getMaterial('skin', 0x8b654b),
    glove: getMaterial('glove', 0x202729),
    red: getMaterial('red', 0xff2020, {
        emissive: 0x990000,
        emissiveIntensity: 1.5
    }),
    white: getMaterial('white', 0xd9dedb),
    visor: getMaterial('visor', 0x101b25, {
        metalness: 0.7,
        roughness: 0.18
    })
};

// ============================================================
// PROCEDURAL FABRIC TEXTURES
// ============================================================

function createFabricTexture(team) {
    const key = 'fabric_' + team;

    if (cache.textures[key]) {
        return cache.textures[key];
    }

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;

    const ctx = canvas.getContext('2d');

    const colors = team === 0
        ? ['#81764b', '#5f6040', '#a39768', '#424832']
        : ['#26364a', '#192431', '#3b4652', '#111a24'];

    ctx.fillStyle = colors[0];
    ctx.fillRect(0, 0, 512, 512);

    // Camouflage patches
    for (let i = 0; i < 520; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const w = 8 + Math.random() * 38;
        const h = 5 + Math.random() * 24;

        ctx.fillStyle = colors[
            Math.floor(Math.random() * colors.length)
        ];

        ctx.beginPath();
        ctx.ellipse(
            x, y, w, h,
            Math.random() * TAU,
            0, TAU
        );
        ctx.fill();
    }

    // Fabric folds
    for (let i = 0; i < 180; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;

        ctx.strokeStyle = Math.random() > 0.5
            ? 'rgba(255,255,255,0.055)'
            : 'rgba(0,0,0,0.12)';

        ctx.lineWidth = 1 + Math.random() * 3;

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(
            x + 15, y + 12,
            x - 12, y + 32,
            x + 8, y + 48
        );
        ctx.stroke();
    }

    // Stitching
    ctx.strokeStyle = 'rgba(20,20,20,0.35)';
    ctx.lineWidth = 1;

    for (let y = 15; y < 512; y += 38) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 1);
    texture.anisotropy = 4;

    cache.textures[key] = texture;

    return texture;
}

function fabricMaterial(team) {
    const key = 'uniform_' + team;

    if (!cache.materials[key]) {
        cache.materials[key] = material(
            0xffffff,
            {
                map: createFabricTexture(team),
                roughness: 1,
                metalness: 0
            }
        );
    }

    return cache.materials[key];
}

// ============================================================
// GEOMETRY HELPERS
// ============================================================

function addMesh(parent, geometry, mat, x, y, z) {
    const mesh = new THREE.Mesh(geometry, mat);

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    parent.add(mesh);

    return mesh;
}

function box(parent, x, y, z, w, h, d, mat) {
    return addMesh(
        parent,
        new THREE.BoxGeometry(w, h, d),
        mat,
        x, y, z
    );
}

function sphere(parent, x, y, z, sx, sy, sz, mat) {
    const mesh = addMesh(
        parent,
        new THREE.SphereGeometry(1, 14, 10),
        mat,
        x, y, z
    );

    mesh.scale.set(sx, sy, sz);

    return mesh;
}

function cylinder(parent, x, y, z, r1, r2, height, mat) {
    return addMesh(
        parent,
        new THREE.CylinderGeometry(r1, r2, height, 12),
        mat,
        x, y, z
    );
}

function lathe(parent, points, mat, x, y, z, segments = 16) {
    const geometry = new THREE.LatheGeometry(
        points.map(p => new THREE.Vector2(p[0], p[1])),
        segments
    );

    return addMesh(parent, geometry, mat, x, y, z);
}

function extruded(parent, points, depth, mat, x, y, z) {
    const shape = new THREE.Shape();

    points.forEach((p, i) => {
        if (i === 0) {
            shape.moveTo(p[0], p[1]);
        } else {
            shape.lineTo(p[0], p[1]);
        }
    });

    shape.closePath();

    const geometry = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.018,
        bevelSegments: 2,
        curveSegments: 5
    });

    geometry.translate(-depth / 2, 0, -depth / 2);

    return addMesh(parent, geometry, mat, x, y, z);
}

// ============================================================
// BODY PROFILES
// ============================================================

function makeTorso(parent, team, heavy) {
    const cloth = fabricMaterial(team);

    const points = heavy
        ? [
            [0.18, -0.34],
            [0.22, -0.25],
            [0.25, -0.12],
            [0.27, 0.05],
            [0.25, 0.23],
            [0.20, 0.36],
            [0.12, 0.42],
            [0, 0.44]
        ]
        : [
            [0.15, -0.34],
            [0.19, -0.24],
            [0.22, -0.08],
            [0.24, 0.10],
            [0.21, 0.26],
            [0.16, 0.37],
            [0.09, 0.41],
            [0, 0.42]
        ];

    const torso = lathe(
        parent,
        points,
        cloth,
        0, 1.13, 0,
        20
    );

    torso.scale.set(1, 1, 0.72);

    return torso;
}

function makeNeck(parent, team) {
    const neck = lathe(
        parent,
        [
            [0.07, -0.10],
            [0.085, -0.04],
            [0.085, 0.04],
            [0.065, 0.10],
            [0, 0.12]
        ],
        team === 0 ? MAT.amberDark : MAT.azureDark,
        0, 1.57, 0,
        14
    );

    return neck;
}

// ============================================================
// ARMOR AND EQUIPMENT
// ============================================================

function makeVest(parent, team, heavy) {
    const base = team === 0 ? MAT.amberDark : MAT.azureDark;
    const plate = team === 0 ? MAT.amberLight : MAT.azureLight;

    const width = heavy ? 0.49 : 0.41;
    const height = heavy ? 0.56 : 0.48;

    extruded(
        parent,
        [
            [-width / 2, 0],
            [width / 2, 0],
            [width / 2 - 0.035, height],
            [-width / 2 + 0.035, height]
        ],
        0.19,
        base,
        0, 1.13, -0.005
    );

    // Front ballistic plate
    extruded(
        parent,
        [
            [-0.15, 0],
            [0.15, 0],
            [0.17, 0.32],
            [-0.17, 0.32]
        ],
        0.035,
        plate,
        0, 1.13, -0.12
    );

    // Chest straps
    for (let i = -1; i <= 1; i++) {
        box(
            parent,
            i * 0.12,
            1.22,
            -0.15,
            0.035,
            0.48,
            0.025,
            MAT.rubber
        );
    }

    // Front magazine pouches
    for (let i = -1; i <= 1; i++) {
        const x = i * 0.115;

        extruded(
            parent,
            [
                [-0.045, 0],
                [0.045, 0],
                [0.045, 0.12],
                [-0.045, 0.12]
            ],
            0.045,
            base,
            x, 1.12, -0.17
        );

        box(
            parent,
            x,
            1.225,
            -0.2,
            0.035,
            0.012,
            0.018,
            plate
        );
    }

    // Side pouches
    for (const side of [-1, 1]) {
        box(
            parent,
            side * (width / 2 + 0.025),
            1.10,
            0,
            0.12,
            0.23,
            0.17,
            base
        );

        box(
            parent,
            side * (width / 2 + 0.025),
            1.23,
            -0.01,
            0.11,
            0.018,
            0.16,
            plate
        );
    }

    // Shoulder straps
    for (const side of [-1, 1]) {
        const strap = box(
            parent,
            side * 0.17,
            1.43,
            -0.01,
            0.09,
            0.29,
            0.17,
            base
        );

        strap.rotation.z = side * -0.18;
    }

    if (heavy) {
        // Extra chest armor
        box(
            parent,
            0,
            1.31,
            -0.19,
            0.27,
            0.10,
            0.025,
            MAT.darkSteel
        );

        sphere(
            parent,
            0,
            1.06,
            -0.15,
            0.19,
            0.11,
            0.035,
            MAT.steel
        );
    }
}

// ============================================================
// HEAD AND HELMETS
// ============================================================

function makeHead(parent, team) {
    const dark = team === 0 ? MAT.amberDark : MAT.azureDark;

    lathe(
        parent,
        [
            [0.055, -0.12],
            [0.085, -0.08],
            [0.105, 0],
            [0.11, 0.10],
            [0.09, 0.17],
            [0.05, 0.20],
            [0, 0.21]
        ],
        dark,
        0, 1.77, 0,
        20
    );

    // Face covering / balaclava
    sphere(
        parent,
        0,
        1.72,
        -0.045,
        0.095,
        0.13,
        0.075,
        dark
    );

    // Eye opening
    box(
        parent,
        0,
        1.80,
        -0.115,
        0.15,
        0.035,
        0.015,
        MAT.black
    );

    if (team === 0) {
        // Amber light helmet
        lathe(
            parent,
            [
                [0.02, 0],
                [0.11, 0],
                [0.15, 0.045],
                [0.13, 0.13],
                [0.08, 0.17],
                [0, 0.18]
            ],
            MAT.amber,
            0, 1.91, 0,
            20
        );

        // Helmet brim
        box(
            parent,
            0,
            1.92,
            -0.025,
            0.30,
            0.025,
            0.24,
            MAT.amberDark
        );

        // Headphones
        for (const side of [-1, 1]) {
            sphere(
                parent,
                side * 0.125,
                1.81,
                0,
                0.055,
                0.07,
                0.065,
                MAT.rubber
            );

            cylinder(
                parent,
                side * 0.135,
                1.81,
                -0.01,
                0.018,
                0.018,
                0.04,
                MAT.steel
            );
        }

        // Microphone
        cylinder(
            parent,
            -0.11,
            1.72,
            -0.08,
            0.008,
            0.008,
            0.12,
            MAT.black
        ).rotation.z = 0.8;

    } else {
        // Heavy tactical helmet
        lathe(
            parent,
            [
                [0.01, 0],
                [0.12, 0],
                [0.155, 0.06],
                [0.15, 0.15],
                [0.11, 0.20],
                [0.055, 0.23],
                [0, 0.24]
            ],
            MAT.azureDark,
            0, 1.90, 0,
            20
        );

        // Helmet side rails
        for (const side of [-1, 1]) {
            box(
                parent,
                side * 0.135,
                1.92,
                0,
                0.045,
                0.13,
                0.17,
                MAT.steel
            );

            sphere(
                parent,
                side * 0.15,
                1.82,
                0,
                0.055,
                0.07,
                0.065,
                MAT.darkSteel
            );
        }

        // Protective visor
        const visor = box(
            parent,
            0,
            1.82,
            -0.105,
            0.22,
            0.09,
            0.025,
            MAT.visor
        );

        visor.rotation.x = -0.10;

        box(
            parent,
            0,
            1.76,
            -0.11,
            0.19,
            0.035,
            0.025,
            MAT.glass
        );
    }
}

// ============================================================
// LEGS
// ============================================================

function makeLeg(parent, team, side, heavy) {
    const cloth = fabricMaterial(team);
    const x = side * 0.115;

    const hip = new THREE.Group();
    hip.position.set(x, 0.88, 0);

    parent.add(hip);

    // Anatomical thigh
    lathe(
        hip,
        [
            [0.07, -0.42],
            [0.10, -0.33],
            [0.12, -0.20],
            [0.13, -0.06],
            [0.11, 0.08],
            [0.08, 0.13],
            [0, 0.14]
        ],
        cloth,
        0, 0, 0,
        16
    );

    // Hip joint
    sphere(
        hip,
        0,
        0.07,
        0,
        0.115,
        0.12,
        0.12,
        cloth
    );

    // Knee pivot
    const knee = new THREE.Group();
    knee.position.set(0, -0.36, 0);

    hip.add(knee);

    sphere(
        knee,
        0,
        0,
        -0.015,
        0.095,
        0.09,
        0.10,
        MAT.amberDark
    );

    // Shin
    lathe(
        knee,
        [
            [0.055, -0.42],
            [0.07, -0.34],
            [0.08, -0.18],
            [0.09, -0.06],
            [0.075, 0.05],
            [0, 0.07]
        ],
        cloth,
        0, -0.02, 0,
        16
    );

    // Knee pad
    extruded(
        knee,
        [
            [-0.075, -0.06],
            [0.075, -0.06],
            [0.065, 0.06],
            [-0.065, 0.06]
        ],
        0.035,
        heavy ? MAT.darkSteel : MAT.rubber,
        0, 0, -0.105
    );

    // Boot
    const boot = new THREE.Group();
    boot.position.set(0, -0.40, -0.015);

    knee.add(boot);

    extruded(
        boot,
        [
            [-0.09, -0.06],
            [0.09, -0.06],
            [0.095, 0.07],
            [0.065, 0.13],
            [-0.065, 0.13],
            [-0.095, 0.07]
        ],
        0.20,
        MAT.black,
        0, 0, 0
    );

    // Boot sole
    box(
        boot,
        0,
        -0.055,
        -0.02,
        0.20,
        0.035,
        0.25,
        MAT.rubber
    );

    // Boot laces
    for (let i = 0; i < 4; i++) {
        box(
            boot,
            0,
            0.015 + i * 0.022,
            -0.112,
            0.10,
            0.009,
            0.012,
            MAT.steel
        );
    }

    return { hip, knee, boot };
}

// ============================================================
// ARMS
// ============================================================

function makeArm(parent, team, side, heavy) {
    const cloth = fabricMaterial(team);

    const shoulder = new THREE.Group();

    shoulder.position.set(side * 0.23, 1.42, 0);

    parent.add(shoulder);

    sphere(
        shoulder,
        0,
        0,
        0,
        0.125,
        0.13,
        0.13,
        cloth
    );

    // Upper arm
    lathe(
        shoulder,
        [
            [0.055, -0.34],
            [0.075, -0.26],
            [0.09, -0.12],
            [0.10, 0],
            [0.085, 0.09],
            [0, 0.11]
        ],
        cloth,
        0, -0.16, 0,
        14
    );

    // Elbow joint
    sphere(
        shoulder,
        0,
        -0.36,
        0,
        0.075,
        0.08,
        0.075,
        cloth
    );

    const elbow = new THREE.Group();

    elbow.position.set(0, -0.36, 0);

    shoulder.add(elbow);

    // Forearm
    lathe(
        elbow,
        [
            [0.045, -0.34],
            [0.065, -0.25],
            [0.075, -0.12],
            [0.075, -0.03],
            [0.055, 0.04],
            [0, 0.06]
        ],
        cloth,
        0, -0.12, 0,
        14
    );

    // Wrist
    sphere(
        elbow,
        0,
        -0.30,
        -0.015,
        0.055,
        0.055,
        0.055,
        MAT.glove
    );

    // Gloved hand
    const hand = new THREE.Group();

    hand.position.set(0, -0.35, -0.035);

    elbow.add(hand);

    sphere(
        hand,
        0,
        0,
        -0.035,
        0.075,
        0.065,
        0.09,
        MAT.glove
    );

    // Fingers
    for (let i = 0; i < 4; i++) {
        const fx = (i - 1.5) * 0.032;

        cylinder(
            hand,
            fx,
            -0.055,
            -0.09,
            0.014,
            0.013,
            0.065,
            MAT.glove
        ).rotation.x = 1.1;
    }

    // Thumb
    sphere(
        hand,
        side * -0.065,
        -0.005,
        -0.07,
        0.027,
        0.025,
        0.055,
        MAT.glove
    );

    // Wrist protection
    cylinder(
        elbow,
        0,
        -0.28,
        0,
        0.062,
        0.062,
        0.055,
        MAT.rubber
    );

    return {
        shoulder,
        elbow,
        hand
    };
}

// ============================================================
// WEAPON VISUALS
// ============================================================

function weaponMaterial(color, metalness = 0.55) {
    return material(color, {
        metalness,
        roughness: 0.4
    });
}

function createWeapon(id, team) {
    const root = new THREE.Group();

    const steel = weaponMaterial(0x252d32, 0.85);
    const black = weaponMaterial(0x111719, 0.35);
    const accent = team === 0 ? MAT.amberLight : MAT.azureLight;
    const wood = weaponMaterial(0x59412b, 0.1);

    if (id === 0) {
        // Decorative karambit
        const blade = new THREE.Group();

        root.add(blade);

        extruded(
            blade,
            [
                [0, 0],
                [0.10, 0.02],
                [0.20, 0.12],
                [0.18, 0.19],
                [0.10, 0.14],
                [0.04, 0.08]
            ],
            0.025,
            steel,
            0, 0, 0
        );

        cylinder(
            root,
            0,
            -0.09,
            0,
            0.035,
            0.035,
            0.17,
            black
        );

        sphere(
            root,
            0,
            -0.18,
            0,
            0.05,
            0.05,
            0.035,
            steel
        );

    } else if (id === 1 || id === 2) {
        // Compact pistol silhouette
        const size = id === 2 ? 1.15 : 1;

        box(root, 0, 0, 0, 0.11 * size, 0.10 * size, 0.30 * size, steel);

        box(root, 0, -0.105 * size, 0.025, 0.085 * size, 0.20 * size, 0.12 * size, black);

        cylinder(
            root,
            0,
            0,
            -0.19 * size,
            0.018,
            0.018,
            0.13 * size,
            steel
        );

        box(root, 0, 0.065, 0, 0.10, 0.018, 0.27, black);

        box(root, 0, -0.20 * size, 0.025, 0.095, 0.025, 0.13, black);

        box(root, 0.055, 0.025, 0, 0.012, 0.035, 0.09, accent);

    } else {
        // Long gun silhouette
        const length = id === 6 ? 0.92 : id === 4 ? 0.66 : 0.75;

        box(
            root,
            0,
            0,
            -length * 0.25,
            0.12,
            0.11,
            length * 0.72,
            steel
        );

        box(
            root,
            0,
            -0.10,
            -length * 0.12,
            0.09,
            0.18,
            0.13,
            black
        );

        cylinder(
            root,
            0,
            0,
            -length * 0.78,
            0.025,
            0.025,
            length * 0.55,
            steel
        );

        box(
            root,
            0,
            -0.14,
            -length * 0.25,
            0.075,
            0.20,
            0.10,
            black
        );

        // Magazine
        const magazine = box(
            root,
            0,
            -0.18,
            -length * 0.18,
            0.07,
            0.22,
            0.10,
            black
        );

        if (id === 5) {
            // Curved magazine visual
            magazine.rotation.x = -0.22;
            magazine.scale.y = 1.2;
            magazine.material = wood;
        }

        if (id === 3) {
            // Submachine gun and reflex sight
            box(root, 0, 0.105, -0.06, 0.10, 0.06, 0.13, black);

            box(root, 0, 0.15, -0.06, 0.075, 0.055, 0.025, MAT.glass);

            sphere(
                root,
                0,
                0.15,
                -0.075,
                0.012,
                0.012,
                0.012,
                MAT.red
            );
        }

        if (id === 4) {
            // Shotgun details
            for (let i = 0; i < 4; i++) {
                cylinder(
                    root,
                    0,
                    -0.085,
                    -0.12 - i * 0.09,
                    0.012,
                    0.012,
                    0.018,
                    steel
                );
            }
        }

        if (id === 6) {
            // Sniper optic
            cylinder(
                root,
                0,
                0.105,
                -0.16,
                0.055,
                0.055,
                0.25,
                black
            );

            cylinder(
                root,
                0,
                0.105,
                -0.16,
                0.038,
                0.038,
                0.255,
                MAT.glass
            );

            // Bipod silhouette
            for (const side of [-1, 1]) {
                const leg = cylinder(
                    root,
                    side * 0.07,
                    -0.19,
                    -0.40,
                    0.008,
                    0.008,
                    0.22,
                    steel
                );

                leg.rotation.z = side * 0.3;
            }
        }

        // Team-colored small detail
        box(
            root,
            0.065,
            0.015,
            -0.04,
            0.018,
            0.045,
            0.10,
            accent
        );
    }

    root.scale.setScalar(id === 0 ? 0.8 : 0.75);

    return root;
}

// ============================================================
// BOMB BACKPACK
// ============================================================

function createBomb(parent) {
    const root = new THREE.Group();

    root.position.set(0, 1.15, 0.23);

    parent.add(root);

    box(
        root,
        0,
        0,
        0,
        0.31,
        0.39,
        0.15,
        MAT.black
    );

    box(
        root,
        0,
        0.02,
        0.09,
        0.25,
        0.30,
        0.035,
        MAT.darkSteel
    );

    // Carry straps
    for (const side of [-1, 1]) {
        box(
            root,
            side * 0.18,
            0.03,
            -0.015,
            0.045,
            0.38,
            0.06,
            MAT.rubber
        );
    }

    // Device display
    box(
        root,
        0,
        0.10,
        0.12,
        0.12,
        0.075,
        0.012,
        MAT.steel
    );

    const led = sphere(
        root,
        0.045,
        0.10,
        0.145,
        0.018,
        0.018,
        0.012,
        MAT.red
    );

    // Cables
    for (let i = 0; i < 3; i++) {
        cylinder(
            root,
            -0.065 + i * 0.065,
            -0.13,
            0.11,
            0.008,
            0.008,
            0.12,
            i === 1 ? MAT.red : MAT.steel
        );
    }

    return {
        root,
        led
    };
}

// ============================================================
// OPERATOR RIG
// ============================================================

function buildOperator(p, preview = false) {
    if (!p || !p.mesh) return null;

    const old = rigs.get(p);

    if (old && old.root && old.root.parent) {
        old.root.parent.remove(old.root);
    }

    const root = new THREE.Group();

    root.name = 'OperatorsProRoot';

    // Preserve actor mesh as the external transform container.
    p.mesh.clear();
    p.mesh.add(root);

    const team = p.team === 1 ? 1 : 0;
    const heavy = team === 1;

    const upper = new THREE.Group();

    upper.position.set(0, 0, 0);

    root.add(upper);

    // Pelvis
    const pelvis = lathe(
        root,
        [
            [0.12, -0.12],
            [0.17, -0.07],
            [0.19, 0],
            [0.18, 0.10],
            [0.13, 0.15],
            [0, 0.16]
        ],
        fabricMaterial(team),
        0, 0.90, 0,
        18
    );

    // Torso
    makeTorso(upper, team, heavy);

    makeNeck(upper, team);

    makeVest(upper, team, heavy);

    makeHead(upper, team);

    // Arms
    const leftArm = makeArm(upper, team, -1, heavy);
    const rightArm = makeArm(upper, team, 1, heavy);

    // Legs
    const leftLeg = makeLeg(root, team, -1, heavy);
    const rightLeg = makeLeg(root, team, 1, heavy);

    // Shoulder patches
    for (const side of [-1, 1]) {
        const patch = box(
            upper,
            side * 0.27,
            1.43,
            -0.015,
            0.09,
            0.11,
            0.035,
            team === 0 ? MAT.amberLight : MAT.azureLight
        );

        patch.rotation.z = side * -0.15;
    }

    // Weapon holder
    const weaponHolder = new THREE.Group();

    weaponHolder.position.set(0.19, 1.04, -0.28);

    upper.add(weaponHolder);

    // Weapon
    const weapon = new THREE.Group();

    weaponHolder.add(weapon);

    // Arm aiming positions
    leftArm.shoulder.rotation.x = -0.8;
    leftArm.shoulder.rotation.z = 0.35;

    rightArm.shoulder.rotation.x = -0.95;
    rightArm.shoulder.rotation.z = -0.15;

    leftArm.elbow.rotation.x = -0.5;
    rightArm.elbow.rotation.x = -0.65;

    const bomb = createBomb(root);

    bomb.root.visible = false;

    const rig = {
        root,
        upper,
        pelvis,
        leftArm,
        rightArm,
        leftLeg,
        rightLeg,
        weaponHolder,
        weapon,
        bomb,
        team,
        preview,
        walk: 0,
        fall: 0,
        crouch: 0,
        lastWeapon: -999
    };

    rigs.set(p, rig);

    updateWeapon(p, rig);

    return rig;
}

// ============================================================
// WEAPON UPDATE
// ============================================================

function getWeaponId(p) {
    const id = p.guns?.[p.slot]?.id ?? 1;

    return Number.isFinite(id) ? Math.max(0, Math.min(6, id)) : 1;
}

function updateWeapon(p, rig) {
    if (!rig) return;

    const id = getWeaponId(p);

    if (rig.lastWeapon === id && rig.weapon.children.length) {
        return;
    }

    rig.weapon.clear();

    const model = createWeapon(id, p.team);

    model.position.set(0, 0, 0);

    model.rotation.set(0, 0, 0);

    rig.weapon.add(model);

    rig.weapon.rotation.set(
        0,
        id === 0 ? -0.2 : 0,
        id === 0 ? 0.6 : 0
    );

    rig.lastWeapon = id;
}

// ============================================================
// BOMB CARRIER
// ============================================================

function updateBomb(p, rig) {
    if (!rig) return;

    const carrying = typeof carrier !== 'undefined' && carrier === p;

    rig.bomb.root.visible = carrying;

    if (carrying) {
        rig.bomb.led.material.emissiveIntensity =
            0.5 + (Math.sin(bombTime * CONFIG.bombBlinkSpeed) + 1) * 2;
    }
}

// ============================================================
// ANIMATION
// ============================================================

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function smooth(current, target, speed, dt) {
    return lerp(
        current,
        target,
        Math.min(1, dt * speed)
    );
}

function animateOperator(p, rig, dt) {
    if (!p || !rig) return;

    const alive = p.alive !== false;
    const moving = !!p.moving;
    const duck = !!p.duck;

    const speed = moving ? 1 : 0;

    animationTime += dt;

    rig.walk += dt * (moving ? CONFIG.walkSpeed : 2);

    // Smooth crouching
    rig.crouch = smooth(
        rig.crouch,
        duck ? 1 : 0,
        9,
        dt
    );

    // Smooth falling
    const targetFall = alive
        ? 0
        : Math.max(0.15, Number(p.fall) || 0.8);

    rig.fall = smooth(
        rig.fall,
        targetFall,
        CONFIG.fallSpeed,
        dt
    );

    const crouch = rig.crouch;
    const fall = rig.fall;

    const wave = Math.sin(rig.walk);
    const wave2 = Math.sin(rig.walk + PI);

    // Walking
    const legSwing = wave * 0.55 * speed;
    const otherLegSwing = wave2 * 0.55 * speed;

    rig.leftLeg.hip.rotation.x = smooth(
        rig.leftLeg.hip.rotation.x,
        legSwing,
        12,
        dt
    );

    rig.rightLeg.hip.rotation.x = smooth(
        rig.rightLeg.hip.rotation.x,
        otherLegSwing,
        12,
        dt
    );

    // Knee response
    rig.leftLeg.knee.rotation.x = smooth(
        rig.leftLeg.knee.rotation.x,
        Math.max(0, -legSwing) * 0.8,
        10,
        dt
    );

    rig.rightLeg.knee.rotation.x = smooth(
        rig.rightLeg.knee.rotation.x,
        Math.max(0, -otherLegSwing) * 0.8,
        10,
        dt
    );

    // Feet
    rig.leftLeg.boot.rotation.x = wave * 0.10 * speed;

    rig.rightLeg.boot.rotation.x = wave2 * 0.10 * speed;

    // Arms follow body movement
    rig.leftArm.shoulder.rotation.x =
        -0.8 + wave2 * 0.09 * speed;

    rig.rightArm.shoulder.rotation.x =
        -0.95 + wave * 0.09 * speed;

    // Weapon holding
    rig.leftArm.elbow.rotation.x = -0.5;
    rig.rightArm.elbow.rotation.x = -0.65;

    // Upper-body pitch
    const pitch = THREE.MathUtils.clamp(
        Number(p.pitch) || 0,
        -CONFIG.pitchLimit,
        CONFIG.pitchLimit
    );

    rig.upper.rotation.x = smooth(
        rig.upper.rotation.x,
        -pitch * 0.65,
        9,
        dt
    );

    // Slight torso movement
    rig.upper.rotation.z = smooth(
        rig.upper.rotation.z,
        wave * 0.035 * speed,
        8,
        dt
    );

    // Crouch
    rig.root.position.y = -crouch * 0.36;

    rig.upper.position.y = -crouch * 0.08;

    rig.upper.scale.y = 1 - crouch * 0.12;

    rig.leftLeg.hip.rotation.x += crouch * 0.38;
    rig.rightLeg.hip.rotation.x += crouch * 0.38;

    rig.leftLeg.knee.rotation.x += crouch * 0.85;
    rig.rightLeg.knee.rotation.x += crouch * 0.85;

    // Walking body bounce
    const bounce = Math.abs(Math.sin(rig.walk * 2)) * 0.025 * speed;

    rig.root.position.y += bounce;

    // Death animation
    rig.root.rotation.z = smooth(
        rig.root.rotation.z,
        alive ? 0 : -fall * 1.25,
        5,
        dt
    );

    rig.root.rotation.x = smooth(
        rig.root.rotation.x,
        alive ? 0 : fall * 0.18,
        5,
        dt
    );

    // Dead arms relax
    if (!alive) {
        rig.leftArm.shoulder.rotation.x = lerp(
            rig.leftArm.shoulder.rotation.x,
            -0.2,
            Math.min(1, dt * 3)
        );

        rig.rightArm.shoulder.rotation.x = lerp(
            rig.rightArm.shoulder.rotation.x,
            -0.2,
            Math.min(1, dt * 3)
        );
    }

    updateWeapon(p, rig);

    updateBomb(p, rig);
}

// ============================================================
// PREVIEW ACTOR
// ============================================================

function rebuildPreview() {
    if (typeof previewActor === 'undefined' || !previewActor) {
        return;
    }

    buildOperator(previewActor, true);

    if (typeof previewGun !== 'undefined' && previewGun) {
        previewGun.clear();
    }

    const rig = rigs.get(previewActor);

    if (rig) {
        rig.root.position.y = 0;
    }
}

// ============================================================
// TEAM SWITCHING
// ============================================================

function installPreviewTeam() {
    if (typeof previewTeam !== 'function') return;

    const original = previewTeam;

    window.previewTeam = function (...args) {
        const result = original.apply(this, args);

        rebuildPreview();

        return result;
    };
}

// ============================================================
// DRAW WRAPPER
// ============================================================

function installDraw() {
    if (typeof draw !== 'function') {
        console.warn('[OPERATORS PRO] draw() not found.');
        return;
    }

    const originalDraw = draw;

    window.draw = function (...args) {
        const result = originalDraw.apply(this, args);

        const now = performance.now();

        const dt = Math.min(
            Math.max((now - lastTime) / 1000, 0),
            0.05
        );

        lastTime = now;

        bombTime += dt;

        if (typeof actors !== 'undefined' && Array.isArray(actors)) {
            for (const p of actors) {
                if (!p || !p.mesh) continue;

                let rig = rigs.get(p);

                if (!rig) {
                    rig = buildOperator(p);
                }

                animateOperator(p, rig, dt);

                // First-person player should not see their own body.
                // Dead player model remains visible for death/spectator view.
                if (typeof me !== 'undefined' && p === me) {
                    const dead = p.alive === false;

                    let firstPerson = false;

                    if (
                        typeof camera !== 'undefined' &&
                        camera &&
                        p.mesh
                    ) {
                        const actorPosition = new THREE.Vector3();

                        p.mesh.getWorldPosition(actorPosition);

                        firstPerson =
                            camera.position.distanceTo(actorPosition) < 2.5;
                    }

                    rig.root.visible = dead || !firstPerson;
                } else {
                    rig.root.visible = true;
                }
            }
        }

        // Lobby preview
        if (
            typeof previewActor !== 'undefined' &&
            previewActor &&
            !rigs.has(previewActor)
        ) {
            buildOperator(previewActor, true);
        }

        return result;
    };
}

// ============================================================
// INITIALIZATION
// ============================================================

function initialize() {
    if (typeof actors !== 'undefined' && Array.isArray(actors)) {
        for (const p of actors) {
            if (p && p.mesh) {
                buildOperator(p);
            }
        }
    }

    rebuildPreview();

    installPreviewTeam();

    installDraw();

    console.log(
        '%c SALT FRONTIER: OPERATORS PRO LOADED ',
        'background:#263b32;color:#fff;padding:6px;font-weight:bold'
    );
}

// ============================================================
// SAFE START
// ============================================================

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, {
        once: true
    });
} else {
    initialize();
}

})();
