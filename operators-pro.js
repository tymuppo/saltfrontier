(() => {
'use strict';

// ============================================================
// SALT FRONTIER — OPERATORS PRO v2
// Three.js r128
// Character models, equipment, weapons and animations
// ============================================================

if (typeof THREE === 'undefined') {
    console.error('[OPERATORS PRO] Three.js is missing.');
    return;
}

const PI = Math.PI;
const TAU = PI * 2;

const HEIGHT = 1.80;

const cache = {
    materials: {},
    textures: {}
};

const rigs = new Map();

let lastTime = performance.now();
let bombTime = 0;

// ============================================================
// MATERIALS
// ============================================================

function mat(name, color, options = {}) {
    if (!cache.materials[name]) {
        cache.materials[name] = new THREE.MeshStandardMaterial({
            color,
            roughness: 0.85,
            metalness: 0,
            ...options
        });
    }

    return cache.materials[name];
}

const M = {
    black: mat('black', 0x111619),
    rubber: mat('rubber', 0x181d20),

    steel: mat('steel', 0x343e43, {
        metalness: 0.78,
        roughness: 0.34
    }),

    darkSteel: mat('darkSteel', 0x1b2429, {
        metalness: 0.72,
        roughness: 0.38
    }),

    amber: mat('amber', 0x948354),
    amberDark: mat('amberDark', 0x4d5036),
    amberLight: mat('amberLight', 0xb2a174),

    azure: mat('azure', 0x26394d),
    azureDark: mat('azureDark', 0x151e29),
    azureLight: mat('azureLight', 0x53677c),

    glove: mat('glove', 0x222a2c),

    skin: mat('skin', 0x8b654c),

    visor: mat('visor', 0x243c4a, {
        metalness: 0.65,
        roughness: 0.16,
        transparent: true,
        opacity: 0.55
    }),

    glass: mat('glass', 0x6b9eae, {
        metalness: 0.5,
        roughness: 0.1,
        transparent: true,
        opacity: 0.5
    }),

    red: mat('red', 0xff1717, {
        emissive: 0xff0000,
        emissiveIntensity: 1
    })
};

// ============================================================
// FABRIC TEXTURES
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
        ? ['#77734b', '#555b3c', '#a09262', '#3e4931']
        : ['#27394d', '#172534', '#465365', '#101923'];

    ctx.fillStyle = colors[0];
    ctx.fillRect(0, 0, 512, 512);

    // Camouflage
    for (let i = 0; i < 450; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;

        ctx.fillStyle = colors[
            Math.floor(Math.random() * colors.length)
        ];

        ctx.beginPath();

        ctx.ellipse(
            x,
            y,
            8 + Math.random() * 27,
            4 + Math.random() * 15,
            Math.random() * TAU,
            0,
            TAU
        );

        ctx.fill();
    }

    // Fabric folds
    for (let i = 0; i < 200; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;

        ctx.strokeStyle = Math.random() > 0.5
            ? 'rgba(255,255,255,0.055)'
            : 'rgba(0,0,0,0.13)';

        ctx.lineWidth = 1 + Math.random() * 2;

        ctx.beginPath();

        ctx.moveTo(x, y);

        ctx.bezierCurveTo(
            x + 15,
            y + 15,
            x - 10,
            y + 30,
            x + 10,
            y + 50
        );

        ctx.stroke();
    }

    // Stitching
    ctx.strokeStyle = 'rgba(15,15,15,0.3)';
    ctx.lineWidth = 1;

    for (let y = 0; y < 512; y += 42) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 4;

    cache.textures[key] = texture;

    return texture;
}

function cloth(team) {
    const key = 'cloth_' + team;

    if (!cache.materials[key]) {
        cache.materials[key] = new THREE.MeshStandardMaterial({
            map: createFabricTexture(team),
            roughness: 1,
            metalness: 0
        });
    }

    return cache.materials[key];
}

// ============================================================
// GEOMETRY HELPERS
// ============================================================

function mesh(parent, geometry, material, x, y, z) {
    const object = new THREE.Mesh(geometry, material);

    object.position.set(x, y, z);

    object.castShadow = true;
    object.receiveShadow = true;

    parent.add(object);

    return object;
}

function box(parent, x, y, z, w, h, d, material) {
    return mesh(
        parent,
        new THREE.BoxGeometry(w, h, d),
        material,
        x, y, z
    );
}

function sphere(parent, x, y, z, sx, sy, sz, material) {
    const object = mesh(
        parent,
        new THREE.SphereGeometry(1, 16, 12),
        material,
        x, y, z
    );

    object.scale.set(sx, sy, sz);

    return object;
}

function cylinder(parent, x, y, z, r1, r2, h, material) {
    return mesh(
        parent,
        new THREE.CylinderGeometry(r1, r2, h, 14),
        material,
        x, y, z
    );
}

function lathe(parent, points, material, x, y, z, segments = 20) {
    const geometry = new THREE.LatheGeometry(
        points.map(point => new THREE.Vector2(
            point[0],
            point[1]
        )),
        segments
    );

    return mesh(parent, geometry, material, x, y, z);
}

function extrude(parent, points, depth, material, x, y, z) {
    const shape = new THREE.Shape();

    points.forEach((point, index) => {
        if (index === 0) {
            shape.moveTo(point[0], point[1]);
        } else {
            shape.lineTo(point[0], point[1]);
        }
    });

    shape.closePath();

    const geometry = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.009,
        bevelSegments: 2,
        curveSegments: 5
    });

    geometry.translate(-depth / 2, 0, 0);

    return mesh(parent, geometry, material, x, y, z);
}

// ============================================================
// TORSO — ATHLETIC V SHAPE
// ============================================================

function buildTorso(parent, team) {
    const body = cloth(team);

    const torso = lathe(
        parent,
        [
            [0.075, -0.40],
            [0.105, -0.34],
            [0.13, -0.25],
            [0.15, -0.12],
            [0.19, 0.08],
            [0.185, 0.21],
            [0.16, 0.31],
            [0.105, 0.39],
            [0, 0.41]
        ],
        body,
        0,
        1.20,
        0,
        24
    );

    torso.scale.z = 0.65;

    return torso;
}

// ============================================================
// NECK
// ============================================================

function buildNeck(parent, team) {
    return lathe(
        parent,
        [
            [0.045, -0.08],
            [0.055, -0.03],
            [0.055, 0.05],
            [0.045, 0.09],
            [0, 0.10]
        ],
        team === 0 ? M.amberDark : M.azureDark,
        0,
        1.585,
        0,
        16
    );
}

// ============================================================
// ARMOR
// ============================================================

function buildArmor(parent, team) {
    const base = team === 0 ? M.amberDark : M.azureDark;

    const plate = team === 0 ? M.amberLight : M.azureLight;

    // Close-fitting vest
    extrude(
        parent,
        [
            [-0.16, 0],
            [0.16, 0],
            [0.185, 0.28],
            [0.17, 0.39],
            [-0.17, 0.39],
            [-0.185, 0.28]
        ],
        0.10,
        base,
        0,
        1.055,
        -0.015
    );

    // Front armor plate
    extrude(
        parent,
        [
            [-0.135, 0],
            [0.135, 0],
            [0.15, 0.26],
            [-0.15, 0.26]
        ],
        0.025,
        plate,
        0,
        1.12,
        -0.075
    );

    // Shoulder straps
    for (const side of [-1, 1]) {
        const strap = box(
            parent,
            side * 0.13,
            1.44,
            -0.035,
            0.065,
            0.28,
            0.10,
            base
        );

        strap.rotation.z = side * -0.15;
    }

    // Chest pouches
    for (let i = -1; i <= 1; i++) {
        const x = i * 0.09;

        extrude(
            parent,
            [
                [-0.035, 0],
                [0.035, 0],
                [0.035, 0.095],
                [-0.035, 0.095]
            ],
            0.025,
            base,
            x,
            1.12,
            -0.105
        );

        box(
            parent,
            x,
            1.215,
            -0.125,
            0.035,
            0.009,
            0.012,
            plate
        );
    }

    // Side equipment
    for (const side of [-1, 1]) {
        box(
            parent,
            side * 0.18,
            1.12,
            0,
            0.055,
            0.15,
            0.11,
            base
        );

        box(
            parent,
            side * 0.18,
            1.20,
            -0.005,
            0.05,
            0.012,
            0.10,
            plate
        );
    }

    // Belt
    cylinder(
        parent,
        0,
        1.025,
        0,
        0.145,
        0.145,
        0.045,
        M.black
    );

    box(
        parent,
        0,
        1.025,
        -0.105,
        0.07,
        0.045,
        0.025,
        M.steel
    );
}

// ============================================================
// HEAD — 1.62 TO 1.82
// ============================================================

function buildHead(parent, team) {
    const dark = team === 0 ? M.amberDark : M.azureDark;

    // Head radius approximately 0.095
    sphere(
        parent,
        0,
        1.72,
        0,
        0.095,
        0.105,
        0.085,
        dark
    );

    // Balaclava lower section
    sphere(
        parent,
        0,
        1.675,
        -0.025,
        0.082,
        0.075,
        0.075,
        dark
    );

    // Eye area
    box(
        parent,
        0,
        1.735,
        -0.079,
        0.14,
        0.028,
        0.012,
        M.black
    );

    // Eyes
    for (const side of [-1, 1]) {
        sphere(
            parent,
            side * 0.035,
            1.735,
            -0.087,
            0.012,
            0.009,
            0.008,
            M.skin
        );
    }

    if (team === 0) {
        // Light helmet
        lathe(
            parent,
            [
                [0.015, 0],
                [0.065, 0],
                [0.09, 0.035],
                [0.088, 0.075],
                [0.06, 0.105],
                [0, 0.11]
            ],
            M.amber,
            0,
            1.79,
            0,
            20
        );

        // Brim
        box(
            parent,
            0,
            1.82,
            -0.035,
            0.19,
            0.012,
            0.15,
            M.amberDark
        );

        // Ear protection
        for (const side of [-1, 1]) {
            sphere(
                parent,
                side * 0.094,
                1.735,
                0,
                0.025,
                0.035,
                0.035,
                M.black
            );

            sphere(
                parent,
                side * 0.10,
                1.735,
                -0.01,
                0.016,
                0.021,
                0.021,
                M.steel
            );
        }

    } else {
        // Compact heavy helmet
        lathe(
            parent,
            [
                [0.015, 0],
                [0.07, 0],
                [0.095, 0.035],
                [0.09, 0.075],
                [0.06, 0.11],
                [0, 0.12]
            ],
            M.azureDark,
            0,
            1.79,
            0,
            20
        );

        // Helmet side rails
        for (const side of [-1, 1]) {
            box(
                parent,
                side * 0.085,
                1.825,
                0,
                0.025,
                0.09,
                0.09,
                M.steel
            );

            sphere(
                parent,
                side * 0.10,
                1.735,
                0,
                0.022,
                0.033,
                0.032,
                M.darkSteel
            );
        }

        // Protective goggles
        const goggles = box(
            parent,
            0,
            1.735,
            -0.087,
            0.17,
            0.047,
            0.018,
            M.visor
        );

        goggles.rotation.x = -0.05;

        box(
            parent,
            0,
            1.735,
            -0.10,
            0.135,
            0.027,
            0.008,
            M.glass
        );
    }
}
    // ============================================================
// LEGS — 0.00 TO 0.92
// ============================================================

function buildLeg(parent, team, side) {
    const uniform = cloth(team);

    const hip = new THREE.Group();

    hip.position.set(
        side * 0.105,
        0.91,
        0
    );

    parent.add(hip);

    // Thigh: 0.085 at top, 0.062 at knee
    lathe(
        hip,
        [
            [0.045, -0.46],
            [0.055, -0.39],
            [0.062, -0.25],
            [0.072, -0.10],
            [0.085, 0.025],
            [0.075, 0.08],
            [0, 0.09]
        ],
        uniform,
        0,
        -0.02,
        0,
        18
    );

    // Hip joint
    sphere(
        hip,
        0,
        0.025,
        0,
        0.078,
        0.08,
        0.072,
        uniform
    );

    // Knee
    const knee = new THREE.Group();

    knee.position.set(
        0,
        -0.43,
        0
    );

    hip.add(knee);

    sphere(
        knee,
        0,
        0,
        0,
        0.063,
        0.065,
        0.06,
        uniform
    );

    // Shin: 0.06 to 0.045
    lathe(
        knee,
        [
            [0.045, -0.43],
            [0.048, -0.34],
            [0.052, -0.21],
            [0.06, -0.09],
            [0.062, 0.02],
            [0.045, 0.06],
            [0, 0.07]
        ],
        uniform,
        0,
        -0.025,
        0,
        18
    );

    // Compact knee pad
    extrude(
        knee,
        [
            [-0.052, -0.035],
            [0.052, -0.035],
            [0.052, 0.035],
            [-0.052, 0.035]
        ],
        0.025,
        M.rubber,
        0,
        0,
        -0.058
    );

    // Ankle
    sphere(
        knee,
        0,
        -0.385,
        0,
        0.043,
        0.055,
        0.045,
        uniform
    );

    // Tactical boot
    const boot = new THREE.Group();

    boot.position.set(
        0,
        -0.415,
        -0.015
    );

    knee.add(boot);

    lathe(
        boot,
        [
            [0.035, -0.075],
            [0.045, -0.035],
            [0.052, 0.015],
            [0.047, 0.085],
            [0.038, 0.12],
            [0, 0.125]
        ],
        M.black,
        0,
        0,
        0,
        14
    );

    // Short boot toe
    sphere(
        boot,
        0,
        -0.035,
        -0.065,
        0.052,
        0.035,
        0.075,
        M.black
    );

    // Sole
    box(
        boot,
        0,
        -0.075,
        -0.035,
        0.11,
        0.018,
        0.19,
        M.rubber
    );

    // Laces
    for (let i = 0; i < 4; i++) {
        box(
            boot,
            0,
            0.025 + i * 0.018,
            -0.066,
            0.055,
            0.006,
            0.009,
            M.steel
        );
    }

    return {
        hip,
        knee,
        boot
    };
}

// ============================================================
// ARMS — CORRECT ATHLETIC PROPORTIONS
// ============================================================

function buildArm(parent, team, side) {
    const uniform = cloth(team);

    const shoulder = new THREE.Group();

    shoulder.position.set(
        side * 0.21,
        1.42,
        0
    );

    parent.add(shoulder);

    // Shoulder cap
    sphere(
        shoulder,
        0,
        0,
        0,
        0.062,
        0.075,
        0.065,
        uniform
    );

    // Upper arm
    lathe(
        shoulder,
        [
            [0.038, -0.35],
            [0.048, -0.27],
            [0.055, -0.15],
            [0.062, -0.04],
            [0.055, 0.045],
            [0, 0.06]
        ],
        uniform,
        0,
        -0.14,
        0,
        16
    );

    // Elbow
    sphere(
        shoulder,
        0,
        -0.34,
        0,
        0.045,
        0.047,
        0.044,
        uniform
    );

    const elbow = new THREE.Group();

    elbow.position.set(
        0,
        -0.34,
        0
    );

    shoulder.add(elbow);

    // Forearm
    lathe(
        elbow,
        [
            [0.038, -0.32],
            [0.041, -0.24],
            [0.047, -0.13],
            [0.052, -0.04],
            [0.043, 0.035],
            [0, 0.045]
        ],
        uniform,
        0,
        -0.12,
        0,
        16
    );

    // Wrist
    sphere(
        elbow,
        0,
        -0.30,
        -0.005,
        0.038,
        0.038,
        0.036,
        M.glove
    );

    // Hand
    const hand = new THREE.Group();

    hand.position.set(
        0,
        -0.34,
        -0.025
    );

    elbow.add(hand);

    sphere(
        hand,
        0,
        0,
        -0.015,
        0.045,
        0.045,
        0.055,
        M.glove
    );

    // Four fingers
    for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 0.019;

        sphere(
            hand,
            x,
            -0.036,
            -0.05,
            0.011,
            0.025,
            0.013,
            M.glove
        );
    }

    // Thumb
    sphere(
        hand,
        side * -0.04,
        -0.045,
        0.018,
        0.017,
        0.035,
        M.glove
    );

    // Wrist guard
    cylinder(
        elbow,
        0,
        -0.29,
        0,
        0.041,
        0.041,
        0.035,
        M.rubber
    );

    return {
        shoulder,
        elbow,
        hand
    };
}

// ============================================================
// WEAPON MODEL
// ============================================================

function createWeapon(id, team) {
    const root = new THREE.Group();

    const steel = M.steel;
    const black = M.black;

    const accent = team === 0
        ? M.amberLight
        : M.azureLight;

    const wood = mat(
        'weaponWood',
        0x59412d,
        { roughness: 0.65 }
    );

    // All long weapons point along -Z.

    if (id === 0) {
        // Decorative karambit
        extrude(
            root,
            [
                [0, 0],
                [0.06, 0.02],
                [0.12, 0.09],
                [0.09, 0.15],
                [0.025, 0.10],
                [-0.015, 0.04]
            ],
            0.012,
            steel,
            0,
            0,
            0
        );

        cylinder(
            root,
            0,
            -0.09,
            0,
            0.025,
            0.025,
            0.13,
            black
        );

    } else if (id === 1 || id === 2) {
        const scale = id === 2 ? 1.12 : 1;

        // Slide
        box(
            root,
            0,
            0,
            -0.045,
            0.075 * scale,
            0.055 * scale,
            0.19 * scale,
            steel
        );

        // Barrel
        cylinder(
            root,
            0,
            0.005,
            -0.15 * scale,
            0.012,
            0.012,
            0.10 * scale,
            black
        );

        // Grip
        box(
            root,
            0,
            -0.075 * scale,
            0.015,
            0.055 * scale,
            0.12 * scale,
            0.065 * scale,
            black
        );

        // Trigger guard
        const trigger = new THREE.TorusGeometry(
            0.023,
            0.004,
            8,
            14,
            PI
        );

        const guard = mesh(
            root,
            trigger,
            steel,
            0,
            -0.045,
            -0.015
        );

        guard.rotation.x = PI / 2;

        // Rear and front sights
        box(root, 0, 0.035, 0.035, 0.035, 0.015, 0.02, black);
        box(root, 0, 0.035, -0.14, 0.025, 0.015, 0.02, black);

        box(
            root,
            0.04,
            -0.015,
            0,
            0.009,
            0.03,
            0.065,
            accent
        );

    } else {
        // Rifle receiver
        box(
            root,
            0,
            0,
            -0.10,
            0.095,
            0.085,
            0.30,
            steel
        );

        // Barrel
        cylinder(
            root,
            0,
            0.005,
            -0.39,
            0.018,
            0.018,
            0.34,
            steel
        );

        // Muzzle
        cylinder(
            root,
            0,
            0.005,
            -0.57,
            0.023,
            0.023,
            0.06,
            black
        );

        // Stock
        box(
            root,
            0,
            -0.005,
            0.13,
            0.085,
            0.09,
            0.19,
            id === 5 ? wood : black
        );

        // Pistol grip
        box(
            root,
            0,
            -0.10,
            0.005,
            0.055,
            0.15,
            0.075,
            black
        );

        // Magazine
        const magazine = box(
            root,
            0,
            -0.13,
            -0.10,
            0.06,
            0.18,
            0.09,
            black
        );

        if (id === 5) {
            magazine.rotation.x = -0.22;
        }

        // Handguard
        box(
            root,
            0,
            0,
            -0.29,
            0.09,
            0.07,
            0.20,
            black
        );

        // Top rail
        box(
            root,
            0,
            0.055,
            -0.20,
            0.035,
            0.012,
            0.30,
            steel
        );

        for (let i = 0; i < 7; i++) {
            box(
                root,
                0,
                0.066,
                -0.07 - i * 0.038,
                0.04,
                0.009,
                0.012,
                black
            );
        }

        // Submachine gun reflex sight
        if (id === 3) {
            box(
                root,
                0,
                0.115,
                -0.10,
                0.07,
                0.055,
                0.09,
                black
            );

            box(
                root,
                0,
                0.12,
                -0.10,
                0.05,
                0.035,
                0.012,
                M.glass
            );

            sphere(
                root,
                0,
                0.12,
                -0.11,
                0.008,
                0.008,
                0.008,
                M.red
            );
        }

        // Shotgun pump
        if (id === 4) {
            cylinder(
                root,
                0,
                -0.075,
                -0.30,
                0.027,
                0.027,
                0.15,
                wood
            );
        }

        // AK-style curved magazine visual
        if (id === 5) {
            magazine.scale.set(1, 1.1, 1.1);
            magazine.material = black;
        }

        // Sniper scope
        if (id === 6) {
            cylinder(
                root,
                0,
                0.115,
                -0.12,
                0.045,
                0.045,
                0.24,
                black
            );

            cylinder(
                root,
                0,
                0.115,
                -0.12,
                0.032,
                0.032,
                0.245,
                M.glass
            );

            for (const side of [-1, 1]) {
                const bipod = cylinder(
                    root,
                    side * 0.035,
                    -0.105,
                    -0.40,
                    0.006,
                    0.006,
                    0.18,
                    steel
                );

                bipod.rotation.z = side * 0.22;
            }
        }

        // Small team detail
        box(
            root,
            0.052,
            0.015,
            -0.10,
            0.012,
            0.025,
            0.06,
            accent
        );
    }

    root.scale.setScalar(id === 0 ? 0.85 : 0.78);

    return root;
}
    // ============================================================
// BOMB BACKPACK
// ============================================================

function buildBomb(parent) {
    const root = new THREE.Group();

    root.position.set(
        0,
        1.20,
        0.13
    );

    parent.add(root);

    box(
        root,
        0,
        0,
        0,
        0.23,
        0.30,
        0.12,
        M.black
    );

    box(
        root,
        0,
        0,
        -0.065,
        0.19,
        0.24,
        0.025,
        M.darkSteel
    );

    // Straps
    for (const side of [-1, 1]) {
        box(
            root,
            side * 0.14,
            0,
            0,
            0.035,
            0.32,
            0.04,
            M.rubber
        );
    }

    // Display
    box(
        root,
        0,
        0.065,
        -0.09,
        0.10,
        0.06,
        0.012,
        M.steel
    );

    // Red indicator
    const led = sphere(
        root,
        0.035,
        0.065,
        -0.105,
        0.012,
        0.012,
        0.012,
        M.red
    );

    // Cables
    for (let i = 0; i < 3; i++) {
        cylinder(
            root,
            -0.05 + i * 0.05,
            -0.105,
            -0.085,
            0.005,
            0.005,
            0.08,
            i === 1 ? M.red : M.steel
        );
    }

    return {
        root,
        led
    };
}

// ============================================================
// RIG BUILDER
// ============================================================

function buildOperator(p, preview = false) {
    if (!p || !p.mesh) return null;

    const previous = rigs.get(p);

    if (previous && previous.root && previous.root.parent) {
        previous.root.parent.remove(previous.root);
    }

    const team = p.team === 1 ? 1 : 0;

    const root = new THREE.Group();

    root.name = 'OperatorsProRoot';

    p.mesh.clear();

    p.mesh.add(root);

    // Body
    const pelvis = new THREE.Group();

    pelvis.position.set(0, 0, 0);

    root.add(pelvis);

    lathe(
        pelvis,
        [
            [0.085, -0.10],
            [0.12, -0.055],
            [0.13, 0],
            [0.12, 0.07],
            [0.085, 0.11],
            [0, 0.12]
        ],
        cloth(team),
        0,
        0.91,
        0,
        20
    );

    // Upper body
    const upper = new THREE.Group();

    root.add(upper);

    buildTorso(upper, team);
    buildNeck(upper, team);
    buildArmor(upper, team);
    buildHead(upper, team);

    // Arms
    const leftArm = buildArm(upper, team, -1);
    const rightArm = buildArm(upper, team, 1);

    // Legs
    const leftLeg = buildLeg(root, team, -1);
    const rightLeg = buildLeg(root, team, 1);

    // Weapon holder at chest / shoulder height
    const weaponHolder = new THREE.Group();

    weaponHolder.position.set(
        0.14,
        1.26,
        -0.22
    );

    upper.add(weaponHolder);

    const weapon = new THREE.Group();

    weaponHolder.add(weapon);

    // Right hand grips the rear grip.
    // Left hand supports the front of the weapon.
    //
    // These are visual attachment positions. The hand meshes
    // remain parented to their arm joints.

    rightArm.hand.position.set(
        0,
        -0.34,
        -0.025
    );

    leftArm.hand.position.set(
        0,
        -0.34,
        -0.025
    );

    // Initial bent-arm pose
    rightArm.shoulder.rotation.set(
        0.85,
        0,
        0.15
    );

    leftArm.shoulder.rotation.set(
        0.75,
        0,
        -0.25
    );

    rightArm.elbow.rotation.x = 0.75;
    leftArm.elbow.rotation.x = 0.75;

    // Bomb
    const bomb = buildBomb(root);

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
        crouch: 0,
        fall: 0,

        lastWeapon: -999
    };

    rigs.set(p, rig);

    updateWeapon(p, rig);

    return rig;
}

// ============================================================
// WEAPON UPDATE
// ============================================================

function weaponId(p) {
    const id = p.guns?.[p.slot]?.id ?? 1;

    return Math.max(
        0,
        Math.min(6, Number(id) || 0)
    );
}

function updateWeapon(p, rig) {
    if (!rig) return;

    const id = weaponId(p);

    if (
        rig.lastWeapon === id &&
        rig.weapon.children.length > 0
    ) {
        return;
    }

    rig.weapon.clear();

    const model = createWeapon(id, p.team);

    // Barrel direction is -Z.
    model.rotation.set(0, 0, 0);

    rig.weapon.add(model);

    rig.weapon.rotation.set(
        0,
        0,
        id === 0 ? 0.5 : 0
    );

    rig.lastWeapon = id;
}

// ============================================================
// BOMB UPDATE
// ============================================================

function updateBomb(p, rig) {
    if (!rig) return;

    const carrying =
        typeof carrier !== 'undefined' &&
        carrier === p;

    rig.bomb.root.visible = carrying;

    if (carrying) {
        rig.bomb.led.material.emissiveIntensity =
            1 + (
                Math.sin(bombTime * 4) + 1
            ) * 1.8;
    }
}

// ============================================================
// ANIMATION HELPERS
// ============================================================

function smooth(current, target, speed, dt) {
    return current + (
        target - current
    ) * Math.min(1, dt * speed);
}

// ============================================================
// OPERATOR ANIMATION
// ============================================================

function animateOperator(p, rig, dt) {
    if (!p || !rig) return rig;

    // IMPORTANT: rebuild when the player's team changes.
    if (rig.team !== (p.team === 1 ? 1 : 0)) {
        rig = buildOperator(p, rig.preview);
        if (!rig) return null;
    }

    const alive = p.alive !== false;
    const moving = !!p.moving;
    const duck = !!p.duck;
    const speed = moving ? 1 : 0;

    rig.walk += dt * (moving ? 10 : 2);

    const wave = Math.sin(rig.walk);
    const reverseWave = Math.sin(rig.walk + PI);

    // Keep the inner rig upright. game.js rotates p.mesh for death.
    rig.root.rotation.x = 0;
    rig.root.rotation.z = 0;

    // Weapon is not held by a dead operator.
    rig.weapon.visible = alive;

    // Smoothly track the crouch state while alive.
    rig.crouch = smooth(
        rig.crouch,
        alive && duck ? 1 : 0,
        9,
        dt
    );

    const crouch = rig.crouch;

    // Keep the fall value available for compatibility with the game state.
    rig.fall = smooth(
        rig.fall,
        alive ? 0 : Math.max(0.15, Number(p.fall) || 0.8),
        5,
        dt
    );

    if (alive) {
        // Leg swing.
        rig.leftLeg.hip.rotation.x = smooth(
            rig.leftLeg.hip.rotation.x,
            wave * 0.48 * speed + crouch * 0.30,
            12,
            dt
        );

        rig.rightLeg.hip.rotation.x = smooth(
            rig.rightLeg.hip.rotation.x,
            reverseWave * 0.48 * speed + crouch * 0.30,
            12,
            dt
        );

        // Knee movement.
        rig.leftLeg.knee.rotation.x = smooth(
            rig.leftLeg.knee.rotation.x,
            Math.max(0, -wave) * 0.55 + crouch * 0.8,
            12,
            dt
        );

        rig.rightLeg.knee.rotation.x = smooth(
            rig.rightLeg.knee.rotation.x,
            Math.max(0, -reverseWave) * 0.55 + crouch * 0.8,
            12,
            dt
        );

        // Feet.
        rig.leftLeg.boot.rotation.x = wave * 0.10 * speed;
        rig.rightLeg.boot.rotation.x = reverseWave * 0.10 * speed;

        // Arms reach forward toward the weapon (-Z).
        rig.rightArm.shoulder.rotation.x = smooth(
            rig.rightArm.shoulder.rotation.x,
            0.85 + wave * 0.035 * speed,
            8,
            dt
        );

        rig.leftArm.shoulder.rotation.x = smooth(
            rig.leftArm.shoulder.rotation.x,
            0.75 + reverseWave * 0.035 * speed,
            8,
            dt
        );

        rig.rightArm.shoulder.rotation.y = smooth(
            rig.rightArm.shoulder.rotation.y,
            0,
            8,
            dt
        );

        rig.leftArm.shoulder.rotation.y = smooth(
            rig.leftArm.shoulder.rotation.y,
            0,
            8,
            dt
        );

        rig.rightArm.shoulder.rotation.z = smooth(
            rig.rightArm.shoulder.rotation.z,
            0.15,
            8,
            dt
        );

        rig.leftArm.shoulder.rotation.z = smooth(
            rig.leftArm.shoulder.rotation.z,
            -0.25,
            8,
            dt
        );

        rig.rightArm.elbow.rotation.x = smooth(
            rig.rightArm.elbow.rotation.x,
            0.75,
            8,
            dt
        );

        rig.leftArm.elbow.rotation.x = smooth(
            rig.leftArm.elbow.rotation.x,
            0.75,
            8,
            dt
        );

        // Pitch follows the player's look direction.
        const pitch = THREE.MathUtils.clamp(
            Number(p.pitch) || 0,
            -1.15,
            1.15
        );

        rig.upper.rotation.x = smooth(
            rig.upper.rotation.x,
            -pitch * 0.65,
            10,
            dt
        );

        // Small torso rotation while walking.
        rig.upper.rotation.z = smooth(
            rig.upper.rotation.z,
            wave * 0.025 * speed,
            8,
            dt
        );

        // Crouch height and walking bounce.
        rig.root.position.y = -crouch * 0.32;

        rig.upper.position.y = -crouch * 0.08;

        rig.root.position.y +=
            Math.abs(Math.sin(rig.walk * 2)) *
            0.018 *
            speed;
    } else {
        // Dead pose: straighten both legs and knees.
        rig.leftLeg.hip.rotation.x = smooth(
            rig.leftLeg.hip.rotation.x,
            0,
            5,
            dt
        );

        rig.rightLeg.hip.rotation.x = smooth(
            rig.rightLeg.hip.rotation.x,
            0,
            5,
            dt
        );

        rig.leftLeg.knee.rotation.x = smooth(
            rig.leftLeg.knee.rotation.x,
            0,
            5,
            dt
        );

        rig.rightLeg.knee.rotation.x = smooth(
            rig.rightLeg.knee.rotation.x,
            0,
            5,
            dt
        );

        rig.leftLeg.boot.rotation.x = smooth(
            rig.leftLeg.boot.rotation.x,
            0,
            5,
            dt
        );

        rig.rightLeg.boot.rotation.x = smooth(
            rig.rightLeg.boot.rotation.x,
            0,
            5,
            dt
        );

        // Relax both arms alongside the body.
        rig.leftArm.shoulder.rotation.set(
            smooth(rig.leftArm.shoulder.rotation.x, 0, 5, dt),
            smooth(rig.leftArm.shoulder.rotation.y, 0, 5, dt),
            smooth(rig.leftArm.shoulder.rotation.z, -0.15, 5, dt)
        );

        rig.rightArm.shoulder.rotation.set(
            smooth(rig.rightArm.shoulder.rotation.x, 0, 5, dt),
            smooth(rig.rightArm.shoulder.rotation.y, 0, 5, dt),
            smooth(rig.rightArm.shoulder.rotation.z, 0.15, 5, dt)
        );

        rig.leftArm.elbow.rotation.x = smooth(
            rig.leftArm.elbow.rotation.x,
            0,
            5,
            dt
        );

        rig.rightArm.elbow.rotation.x = smooth(
            rig.rightArm.elbow.rotation.x,
            0,
            5,
            dt
        );

        // Remove crouching and pitch offsets from the dead body.
        rig.root.position.y = smooth(
            rig.root.position.y,
            0.15,
            5,
            dt
        );

        rig.upper.position.y = smooth(
            rig.upper.position.y,
            0,
            5,
            dt
        );

        rig.upper.rotation.x = smooth(
            rig.upper.rotation.x,
            0,
            5,
            dt
        );

        rig.upper.rotation.z = smooth(
            rig.upper.rotation.z,
            0,
            5,
            dt
        );
    }

    updateWeapon(p, rig);
    updateBomb(p, rig);

    return rig;
}
    // ============================================================
// PREVIEW
// ============================================================

function rebuildPreview() {
    if (
        typeof previewActor === 'undefined' ||
        !previewActor
    ) {
        return;
    }

    buildOperator(previewActor, true);

    // Remove legacy weapon from lobby stand.
    if (
        typeof previewGun !== 'undefined' &&
        previewGun
    ) {
        previewGun.clear();
    }
}

// ============================================================
// PREVIEW TEAM INTERCEPTION
// ============================================================

function installPreviewTeam() {
    if (typeof previewTeam !== 'function') {
        console.warn('[OPERATORS PRO] previewTeam not found.');
        return;
    }

    const originalPreviewTeam = previewTeam;

    previewTeam = function (team, ...args) {
        // Update team before rebuilding the model.
        if (
            typeof previewActor !== 'undefined' &&
            previewActor
        ) {
            previewActor.team = team === 1 ? 1 : 0;
        }

        const result = originalPreviewTeam.call(
            this,
            team,
            ...args
        );

        // Rebuild after original menu logic.
        if (
            typeof previewActor !== 'undefined' &&
            previewActor
        ) {
            previewActor.team = team === 1 ? 1 : 0;

            buildOperator(previewActor, true);
        }

        if (
            typeof previewGun !== 'undefined' &&
            previewGun
        ) {
            previewGun.clear();
        }

        return result;
    };
}

// ============================================================
// DRAW INTERCEPTION
// ============================================================

function installDraw() {
    if (typeof draw !== 'function') {
        console.warn('[OPERATORS PRO] draw() not found.');
        return;
    }

    const originalDraw = draw;

    draw = function (...args) {
        const result = originalDraw.apply(this, args);

        const now = performance.now();

        const dt = Math.min(
            0.05,
            Math.max(0, (now - lastTime) / 1000)
        );

        lastTime = now;

        bombTime += dt;

        if (
            typeof actors !== 'undefined' &&
            Array.isArray(actors)
        ) {
            for (const p of actors) {
                if (!p || !p.mesh) continue;

                let rig = rigs.get(p);

                if (!rig) {
                    rig = buildOperator(p);
                }

                rig = animateOperator(p, rig, dt);

                // First-person model is completely hidden.
                // Dead player's body remains visible.
                if (
                    typeof me !== 'undefined' &&
                    p === me
                ) {
                    rig.root.visible = (
                        p.alive === false
                    );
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
    if (
        typeof actors !== 'undefined' &&
        Array.isArray(actors)
    ) {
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
        '[OPERATORS PRO] v2 initialized successfully.'
    );
}

// ============================================================
// START
// ============================================================

if (document.readyState === 'loading') {
    document.addEventListener(
        'DOMContentLoaded',
        initialize,
        { once: true }
    );
} else {
    initialize();
}

})();
