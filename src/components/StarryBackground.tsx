import { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  z: number;
  radius: number;
  baseAlpha: number;
  alpha: number;
  twinkleSpeed: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  length: number;
  speed: number;
  angle: number;
  alpha: number;
  active: boolean;
}

const StarryBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Mouse tracking for interactivity
    let mouse = {
      x: width / 2,
      y: height / 2,
      targetX: width / 2,
      targetY: height / 2,
      active: false,
    };

    // Star colors adhering to gold/yellow theme and crisp white
    const colors = ["#ffffff", "#fffbeb", "#fef08a", "#ffd700", "#f59e0b"];

    // Initialize stars
    const starCount = Math.floor(Math.min(width, height) * 0.25);
    const stars: Star[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: Math.random() * 2 + 0.5,
      radius: Math.random() * 1.5 + 0.5,
      baseAlpha: Math.random() * 0.6 + 0.2,
      alpha: Math.random() * 0.6 + 0.2,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    // Shooting star state
    const shootingStar: ShootingStar = {
      x: 0,
      y: 0,
      length: 0,
      speed: 0,
      angle: 0,
      alpha: 0,
      active: false,
    };

    const spawnShootingStar = () => {
      if (shootingStar.active) return;
      shootingStar.x = Math.random() * width;
      shootingStar.y = Math.random() * (height / 2);
      shootingStar.length = Math.random() * 80 + 40;
      shootingStar.speed = Math.random() * 10 + 12;
      shootingStar.angle = Math.PI / 4 + (Math.random() * 0.2 - 0.1);
      shootingStar.alpha = 1;
      shootingStar.active = true;
    };

    // Periodically spawn shooting stars
    const shootingInterval = setInterval(() => {
      if (Math.random() < 0.6) {
        spawnShootingStar();
      }
    }, 4000);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
      mouse.active = true;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouse.targetX = e.touches[0].clientX;
        mouse.targetY = e.touches[0].clientY;
        mouse.active = true;
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("touchmove", handleTouchMove);

    // Render loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Smooth mouse lerp
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      const parallaxX = (mouse.x - width / 2) * 0.02;
      const parallaxY = (mouse.y - height / 2) * 0.02;

      // Draw and update stars
      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];

        // Twinkle effect
        star.alpha += star.twinkleSpeed;
        if (star.alpha > 0.9 || star.alpha < 0.2) {
          star.twinkleSpeed = -star.twinkleSpeed;
        }

        // Parallax position offset based on star depth (z)
        const renderX = (star.x + parallaxX * star.z + width) % width;
        const renderY = (star.y + parallaxY * star.z + height) % height;

        // Mouse proximity interaction (soft glow & push)
        const dx = mouse.x - renderX;
        const dy = mouse.y - renderY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = 120;

        let extraAlpha = 0;
        let extraRadius = 0;

        if (dist < maxDist) {
          const factor = 1 - dist / maxDist;
          extraAlpha = factor * 0.5;
          extraRadius = factor * 1.2;

          // Connect nearby stars to cursor with delicate gold constellation lines
          if (dist < 90) {
            ctx.beginPath();
            ctx.moveTo(renderX, renderY);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(255, 215, 0, ${0.25 * factor})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(renderX, renderY, star.radius + extraRadius, 0, Math.PI * 2);
        ctx.fillStyle = star.color;
        ctx.globalAlpha = Math.min(1, Math.max(0, star.alpha + extraAlpha));
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Draw shooting star
      if (shootingStar.active) {
        shootingStar.x += Math.cos(shootingStar.angle) * shootingStar.speed;
        shootingStar.y += Math.sin(shootingStar.angle) * shootingStar.speed;
        shootingStar.alpha -= 0.015;

        if (
          shootingStar.alpha <= 0 ||
          shootingStar.x > width ||
          shootingStar.y > height
        ) {
          shootingStar.active = false;
        } else {
          const tailX =
            shootingStar.x -
            Math.cos(shootingStar.angle) * shootingStar.length;
          const tailY =
            shootingStar.y -
            Math.sin(shootingStar.angle) * shootingStar.length;

          const gradient = ctx.createLinearGradient(
            shootingStar.x,
            shootingStar.y,
            tailX,
            tailY
          );
          gradient.addColorStop(0, `rgba(255, 235, 59, ${shootingStar.alpha})`);
          gradient.addColorStop(0.4, `rgba(255, 215, 0, ${shootingStar.alpha * 0.6})`);
          gradient.addColorStop(1, "rgba(255, 215, 0, 0)");

          ctx.beginPath();
          ctx.moveTo(shootingStar.x, shootingStar.y);
          ctx.lineTo(tailX, tailY);
          ctx.strokeStyle = gradient;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      clearInterval(shootingInterval);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
};

export default StarryBackground;
