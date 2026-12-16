
(() => {
    const backCanvas = document.getElementById("spaceBackCanvas");
    const frontCanvas = document.getElementById("spaceFrontCanvas");

    if (!backCanvas || !frontCanvas) return;

    const back = backCanvas.getContext("2d");
    const front = frontCanvas.getContext("2d");

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const mouse = {
        x: width / 2,
        y: height / 2,
        targetX: width / 2,
        targetY: height / 2
    };

    let stars = [];
    let particles = [];
    let asteroids = [];
    let comets = [];
    let planets = [];

    const random = (min, max) =>
        Math.random() * (max - min) + min;

    function resizeCanvas() {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);

        [backCanvas, frontCanvas].forEach(canvas => {
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            canvas.style.width = width + "px";
            canvas.style.height = height + "px";
        });

        back.setTransform(dpr, 0, 0, dpr, 0, 0);
        front.setTransform(dpr, 0, 0, dpr, 0, 0);

        createObjects();
    }

    function createObjects() {
        stars = Array.from({ length: 180 }, () => ({
            x: random(0, width),
            y: random(0, height),
            radius: random(0.4, 1.8),
            speed: random(0.05, 0.35),
            alpha: random(0.3, 1),
            phase: random(0, Math.PI * 2)
        }));

        particles = Array.from({ length: 45 }, () => ({
            x: random(0, width),
            y: random(0, height),
            radius: random(1, 3),
            speed: random(0.15, 0.6),
            drift: random(-0.25, 0.25),
            alpha: random(0.2, 0.7)
        }));

        planets = [
            {
                x: width * 0.13,
                y: height * 0.25,
                radius: 55,
                color: "#a44fff",
                speed: 0.12,
                phase: 0
            },
            {
                x: width * 0.86,
                y: height * 0.72,
                radius: 82,
                color: "#168bd5",
                speed: 0.08,
                phase: 2
            },
            {
                x: width * 0.75,
                y: height * 0.16,
                radius: 22,
                color: "#ff9d55",
                speed: 0.18,
                phase: 4
            }
        ];

        asteroids = Array.from({ length: 8 }, () => ({
            x: random(-100, width + 100),
            y: random(0, height),
            radius: random(5, 13),
            speed: random(0.5, 1.5),
            rotation: random(0, 6),
            rotationSpeed: random(-0.015, 0.015),
            drift: random(-0.25, 0.25)
        }));

        comets = [];
    }

    function drawStars(time) {
        back.clearRect(0, 0, width, height);

        // Nebula-like background glow
        const glow = back.createRadialGradient(
            width * 0.5, height * 0.5, 10,
            width * 0.5, height * 0.5, width * 0.7
        );

        glow.addColorStop(0, "rgba(12, 35, 80, 0.2)");
        glow.addColorStop(0.5, "rgba(8, 20, 55, 0.12)");
        glow.addColorStop(1, "rgba(2, 6, 17, 0)");

        back.fillStyle = glow;
        back.fillRect(0, 0, width, height);

        // Twinkling stars
        stars.forEach(star => {
            const twinkle =
                0.5 + Math.sin(time * 0.002 + star.phase) * 0.5;

            const x = star.x +
                (mouse.x - width / 2) * 0.008 * star.speed;

            const y = star.y +
                (mouse.y - height / 2) * 0.008 * star.speed;

            back.beginPath();
            back.arc(x, y, star.radius, 0, Math.PI * 2);

            back.fillStyle =
                `rgba(190, 225, 255, ${star.alpha * twinkle})`;

            back.shadowBlur = 8;
            back.shadowColor = "#64caff";
            back.fill();
        });

        back.shadowBlur = 0;
    }

    function drawPlanets(time) {
        planets.forEach(planet => {
            const floatY =
                Math.sin(time * 0.0005 + planet.phase) * 15;

            const x = planet.x +
                (mouse.x - width / 2) * 0.025;

            const y = planet.y + floatY +
                (mouse.y - height / 2) * 0.025;

            // Planet glow
            const glow = back.createRadialGradient(
                x, y, planet.radius * 0.2,
                x, y, planet.radius * 2.1
            );

            glow.addColorStop(0, planet.color + "55");
            glow.addColorStop(1, "transparent");

            back.fillStyle = glow;
            back.beginPath();
            back.arc(x, y, planet.radius * 2.1, 0, Math.PI * 2);
            back.fill();

            // Planet surface
            const surface = back.createRadialGradient(
                x - planet.radius * 0.4,
                y - planet.radius * 0.4,
                2,
                x, y, planet.radius
            );

            surface.addColorStop(0, "#ffffff");
            surface.addColorStop(0.12, planet.color);
            surface.addColorStop(1, "#07112b");

            back.beginPath();
            back.arc(x, y, planet.radius, 0, Math.PI * 2);
            back.fillStyle = surface;
            back.fill();

            // Planet atmosphere
            back.strokeStyle = planet.color + "88";
            back.lineWidth = 2;
            back.beginPath();
            back.arc(x, y, planet.radius + 3, 0, Math.PI * 2);
            back.stroke();
        });
    }

    function drawParticles() {
        particles.forEach(particle => {
            particle.y -= particle.speed;
            particle.x += particle.drift;

            if (particle.y < -10) {
                particle.y = height + 10;
                particle.x = random(0, width);
            }

            if (particle.x < -10) particle.x = width + 10;
            if (particle.x > width + 10) particle.x = -10;

            back.beginPath();
            back.arc(
                particle.x,
                particle.y,
                particle.radius,
                0,
                Math.PI * 2
            );

            back.fillStyle =
                `rgba(0, 220, 255, ${particle.alpha})`;

            back.shadowBlur = 10;
            back.shadowColor = "#00dfff";
            back.fill();
        });

        back.shadowBlur = 0;
    }

    function drawAsteroids() {
        asteroids.forEach(rock => {
            rock.x -= rock.speed;
            rock.y += rock.drift;
            rock.rotation += rock.rotationSpeed;

            if (rock.x < -40) {
                rock.x = width + 40;
                rock.y = random(0, height);
            }

            front.save();
            front.translate(rock.x, rock.y);
            front.rotate(rock.rotation);

            front.beginPath();

            for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2;
                const variation =
                    rock.radius * random(0.75, 1.2);

                const x = Math.cos(angle) * variation;
                const y = Math.sin(angle) * variation;

                if (i === 0) front.moveTo(x, y);
                else front.lineTo(x, y);
            }

            front.closePath();

            const surface = front.createLinearGradient(
                -rock.radius, -rock.radius,
                rock.radius, rock.radius
            );

            surface.addColorStop(0, "#9baec5");
            surface.addColorStop(0.5, "#465b78");
            surface.addColorStop(1, "#18253b");

            front.fillStyle = surface;
            front.fill();

            front.strokeStyle = "rgba(160, 210, 255, 0.5)";
            front.lineWidth = 1;
            front.stroke();

            // Crater
            front.beginPath();
            front.arc(
                -rock.radius * 0.2,
                -rock.radius * 0.1,
                rock.radius * 0.22,
                0,
                Math.PI * 2
            );

            front.fillStyle = "rgba(5, 12, 28, 0.55)";
            front.fill();

            front.restore();
        });
    }

    function createComet() {
        const fromLeft = Math.random() > 0.5;

        comets.push({
            x: fromLeft ? -100 : width + 100,
            y: random(0, height * 0.8),
            speedX: fromLeft ? random(5, 9) : -random(5, 9),
            speedY: random(1, 3),
            length: random(60, 130),
            life: 1
        });
    }

    function drawComets() {
        comets.forEach((comet, index) => {
            comet.x += comet.speedX;
            comet.y += comet.speedY;
            comet.life -= 0.004;

            const tailX = comet.x -
                comet.speedX * (comet.length / 10);

            const tailY = comet.y -
                comet.speedY * (comet.length / 10);

            const gradient = front.createLinearGradient(
                comet.x, comet.y, tailX, tailY
            );

            gradient.addColorStop(0, "#ffffff");
            gradient.addColorStop(0.2, "#00e5ff");
            gradient.addColorStop(1, "transparent");

            front.beginPath();
            front.moveTo(comet.x, comet.y);
            front.lineTo(tailX, tailY);

            front.strokeStyle = gradient;
            front.lineWidth = 3;
            front.lineCap = "round";
            front.stroke();

            front.beginPath();
            front.arc(comet.x, comet.y, 3, 0, Math.PI * 2);

            front.fillStyle = "#ffffff";
            front.shadowBlur = 20;
            front.shadowColor = "#00e5ff";
            front.fill();

            if (
                comet.life <= 0 ||
                comet.x < -200 ||
                comet.x > width + 200 ||
                comet.y > height + 100
            ) {
                comets.splice(index, 1);
            }
        });

        front.shadowBlur = 0;
    }

    let lastComet = 0;

    function animate(time) {
        drawStars(time);
        drawPlanets(time);
        drawParticles();

        front.clearRect(0, 0, width, height);

        drawAsteroids();
        drawComets();

        // Randomly launch a comet
        if (time - lastComet > random(3500, 6500)) {
            createComet();
            lastComet = time;
        }

        // Smooth mouse movement
        mouse.x += (mouse.targetX - mouse.x) * 0.04;
        mouse.y += (mouse.targetY - mouse.y) * 0.04;

        requestAnimationFrame(animate);
    }

    window.addEventListener("mousemove", event => {
        mouse.targetX = event.clientX;
        mouse.targetY = event.clientY;
    });

    window.addEventListener("resize", resizeCanvas);

    resizeCanvas();
    requestAnimationFrame(animate);
})();
