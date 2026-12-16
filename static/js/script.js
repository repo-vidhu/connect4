
/* =====================================================
   FIGHTER SQUADRON - MILITARY FLIGHT HUD
   Login page background animation
===================================================== */

const backCanvas = document.getElementById("spaceBackCanvas");
const frontCanvas = document.getElementById("spaceFrontCanvas");
const mouseGlow = document.getElementById("mouseGlow");

if (!backCanvas || !frontCanvas) {
    console.warn("Flight HUD canvases were not found.");
} else {
    const backCtx = backCanvas.getContext("2d");
    const frontCtx = frontCanvas.getContext("2d");

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = {
        x: width / 2,
        y: height / 2,
        targetX: width / 2,
        targetY: height / 2
    };

    let radarAngle = 0;
    let particles = [];
    let aircraft = [];
    let frame = 0;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    /* -------------------------------
       CANVAS RESIZING
    -------------------------------- */

    function resizeCanvas() {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);

        [backCanvas, frontCanvas].forEach(canvas => {
            canvas.width = width * dpr;
            canvas.height = height * dpr;

            canvas.style.width = width + "px";
            canvas.style.height = height + "px";

            const ctx = canvas.getContext("2d");
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        });

        createParticles();
        createAircraft();
    }

    /* -------------------------------
       BACKGROUND PARTICLES
    -------------------------------- */

    function createParticles() {
        particles = [];

        for (let i = 0; i < 90; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                size: Math.random() * 1.8 + 0.4,
                speed: Math.random() * 0.35 + 0.1,
                opacity: Math.random() * 0.5 + 0.15
            });
        }
    }

    /* -------------------------------
       AIRCRAFT SILHOUETTES
    -------------------------------- */

    function createAircraft() {
        aircraft = [];

        for (let i = 0; i < 3; i++) {
            aircraft.push({
                x: Math.random() * width,
                y: Math.random() * height,
                scale: Math.random() * 0.5 + 0.5,
                speed: Math.random() * 0.25 + 0.1,
                opacity: Math.random() * 0.12 + 0.04
            });
        }
    }

    function drawJet(ctx, jet) {
        ctx.save();

        ctx.translate(jet.x, jet.y);
        ctx.scale(jet.scale, jet.scale);

        ctx.fillStyle = `rgba(160,190,150,${jet.opacity})`;

        // Fighter jet viewed from above
        ctx.beginPath();
        ctx.moveTo(0, -35);
        ctx.lineTo(7, -5);
        ctx.lineTo(34, 12);
        ctx.lineTo(32, 18);
        ctx.lineTo(7, 12);
        ctx.lineTo(5, 30);
        ctx.lineTo(15, 38);
        ctx.lineTo(13, 42);
        ctx.lineTo(0, 36);
        ctx.lineTo(-13, 42);
        ctx.lineTo(-15, 38);
        ctx.lineTo(-5, 30);
        ctx.lineTo(-7, 12);
        ctx.lineTo(-32, 18);
        ctx.lineTo(-34, 12);
        ctx.lineTo(-7, -5);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }

    /* -------------------------------
       MILITARY GRID
    -------------------------------- */

    function drawGrid(ctx) {
        ctx.strokeStyle = "rgba(130,165,110,0.075)";
        ctx.lineWidth = 1;

        const spacing = 55;

        for (let x = 0; x < width; x += spacing) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }

        for (let y = 0; y < height; y += spacing) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
    }

    /* -------------------------------
       RADAR DISPLAY
    -------------------------------- */

    function drawRadar(ctx) {
        const x = width - 135;
        const y = 135;
        const radius = 85;

        ctx.save();

        ctx.translate(x, y);

        // Radar rings
        ctx.strokeStyle = "rgba(150,190,120,0.22)";
        ctx.lineWidth = 1;

        for (let r = 25; r <= radius; r += 25) {
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Cross lines
        ctx.beginPath();
        ctx.moveTo(-radius, 0);
        ctx.lineTo(radius, 0);
        ctx.moveTo(0, -radius);
        ctx.lineTo(0, radius);
        ctx.stroke();

        // Radar sweep
        const gradient = ctx.createConicalGradient
            ? null
            : null;

        ctx.save();
        ctx.rotate(radarAngle);

        const sweep = ctx.createLinearGradient(0, 0, radius, 0);
        sweep.addColorStop(0, "rgba(160,220,120,0.35)");
        sweep.addColorStop(1, "rgba(160,220,120,0)");

        ctx.fillStyle = sweep;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius, -0.5, 0.5);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "rgba(170,220,130,0.7)";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(radius, 0);
        ctx.stroke();

        ctx.restore();

        // Radar centre
        ctx.fillStyle = "#b6d58b";
        ctx.shadowColor = "#a4d66b";
        ctx.shadowBlur = 10;

        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        ctx.shadowBlur = 0;
    }

    /* -------------------------------
       TARGETING RETICLE
    -------------------------------- */

    function drawTarget(ctx) {
        const x = pointer.x;
        const y = pointer.y;

        ctx.save();

        ctx.translate(x, y);
        ctx.rotate(frame * 0.002);

        ctx.strokeStyle = "rgba(190,210,145,0.65)";
        ctx.lineWidth = 1.2;

        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, 34, 0.2, 1.1);
        ctx.stroke();

        // Targeting crosshair
        ctx.beginPath();
        ctx.moveTo(-45, 0);
        ctx.lineTo(-12, 0);

        ctx.moveTo(12, 0);
        ctx.lineTo(45, 0);

        ctx.moveTo(0, -45);
        ctx.lineTo(0, -12);

        ctx.moveTo(0, 12);
        ctx.lineTo(0, 45);

        ctx.stroke();

        ctx.restore();
    }

    /* -------------------------------
       HUD LABELS
    -------------------------------- */

    function drawHUDText(ctx) {
        ctx.save();

        ctx.font = "11px monospace";
        ctx.fillStyle = "rgba(185,210,150,0.65)";

        ctx.fillText("FLIGHT SYSTEM // ONLINE", 25, 35);
        ctx.fillText("SQUADRON CONTROL", 25, 52);

        ctx.fillText(
            "RADAR ACTIVE",
            width - 190,
            245
        );

        ctx.fillText(
            "SECTOR 07",
            width - 190,
            262
        );

        // Bottom status
        ctx.fillText(
            "TACTICAL DISPLAY ACTIVE",
            25,
            height - 25
        );

        ctx.fillText(
            "SYSTEM STATUS: NORMAL",
            width - 220,
            height - 25
        );

        ctx.restore();
    }

    /* -------------------------------
       MOVING PARTICLES
    -------------------------------- */

    function drawParticles(ctx) {
        particles.forEach(p => {
            p.y += p.speed;

            if (p.y > height) {
                p.y = 0;
                p.x = Math.random() * width;
            }

            ctx.fillStyle =
                `rgba(175,205,145,${p.opacity})`;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    /* -------------------------------
       BACKGROUND ANIMATION
    -------------------------------- */

    function drawBackground() {
        backCtx.clearRect(0, 0, width, height);

        backCtx.fillStyle = "#101711";
        backCtx.fillRect(0, 0, width, height);

        // Military green atmospheric lighting
        const glow = backCtx.createRadialGradient(
            width * 0.5,
            height * 0.45,
            10,
            width * 0.5,
            height * 0.45,
            Math.max(width, height) * 0.8
        );

        glow.addColorStop(0, "rgba(72,100,58,0.18)");
        glow.addColorStop(1, "rgba(5,10,7,0.9)");

        backCtx.fillStyle = glow;
        backCtx.fillRect(0, 0, width, height);

        drawGrid(backCtx);
        drawParticles(backCtx);

        aircraft.forEach(jet => {
            jet.x += jet.speed;

            if (jet.x > width + 100) {
                jet.x = -100;
                jet.y = Math.random() * height;
            }

            drawJet(backCtx, jet);
        });

        drawRadar(backCtx);
        drawHUDText(backCtx);
    }

    /* -------------------------------
       FOREGROUND ANIMATION
    -------------------------------- */

    function drawForeground() {
        frontCtx.clearRect(0, 0, width, height);

        drawTarget(frontCtx);

        // Scanning horizontal line
        const scanY = (frame * 0.7) % height;

        frontCtx.strokeStyle =
            "rgba(155,195,120,0.08)";

        frontCtx.beginPath();
        frontCtx.moveTo(0, scanY);
        frontCtx.lineTo(width, scanY);
        frontCtx.stroke();

        // Corner brackets
        const size = 35;
        const margin = 20;

        frontCtx.strokeStyle =
            "rgba(170,200,135,0.3)";

        frontCtx.lineWidth = 2;

        const corners = [
            [margin, margin, 1, 1],
            [width - margin, margin, -1, 1],
            [margin, height - margin, 1, -1],
            [width - margin, height - margin, -1, -1]
        ];

        corners.forEach(([x, y, dx, dy]) => {
            frontCtx.beginPath();
            frontCtx.moveTo(x + dx * size, y);
            frontCtx.lineTo(x, y);
            frontCtx.lineTo(x, y + dy * size);
            frontCtx.stroke();
        });
    }

    /* -------------------------------
       ANIMATION LOOP
    -------------------------------- */

    function animate() {
        frame++;

        pointer.x += (pointer.targetX - pointer.x) * 0.08;
        pointer.y += (pointer.targetY - pointer.y) * 0.08;

        radarAngle += 0.012;

        drawBackground();
        drawForeground();

        requestAnimationFrame(animate);
    }

    /* -------------------------------
       MOUSE INTERACTION
    -------------------------------- */

    document.addEventListener("mousemove", event => {
        pointer.targetX = event.clientX;
        pointer.targetY = event.clientY;

        if (mouseGlow) {
            mouseGlow.style.left = event.clientX + "px";
            mouseGlow.style.top = event.clientY + "px";
        }
    });

    /* -------------------------------
       INITIALIZE
    -------------------------------- */

    window.addEventListener("resize", resizeCanvas);

    resizeCanvas();

    if (reducedMotion) {
        drawBackground();
        drawForeground();
    } else {
        animate();
    }

    console.log("FIGHTER SQUADRON HUD INITIALIZED");
}
