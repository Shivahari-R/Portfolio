import { useEffect, useRef } from "react";
import "./styles/Cursor.css";

const Cursor = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only enable custom cursor on devices with fine pointer (mouse)
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let isHovered = false;
    let isClicked = false;
    let animFrameId: number;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      // Dot follows cursor with zero delay
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
    };

    const render = () => {
      // Lerp for ring smooth tracking
      const ease = 0.16;
      ringX += (mouseX - ringX) * ease;
      ringY += (mouseY - ringY) * ease;

      const hoverScale = isHovered ? 1.6 : 1;
      const clickScale = isClicked ? 0.75 : 1;
      const finalScale = hoverScale * clickScale;

      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${finalScale})`;

      animFrameId = requestAnimationFrame(render);
    };

    const onMouseDown = () => {
      isClicked = true;
      ring.classList.add("cursor-active");
    };

    const onMouseUp = () => {
      isClicked = false;
      ring.classList.remove("cursor-active");
    };

    // Attach listeners to interactive elements
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.closest("a") ||
        target.closest("button") ||
        target.closest("input") ||
        target.closest("textarea") ||
        target.closest("[data-cursor]") ||
        target.closest(".clickable")
      ) {
        const cursorData = target.closest("[data-cursor]")?.getAttribute("data-cursor");
        if (cursorData === "disable") {
          dot.style.opacity = "0";
          ring.style.opacity = "0";
        } else {
          dot.style.opacity = "1";
          ring.style.opacity = "1";
          isHovered = true;
          ring.classList.add("cursor-hover");
          dot.classList.add("dot-hover");
        }
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.closest("a") ||
        target.closest("button") ||
        target.closest("input") ||
        target.closest("textarea") ||
        target.closest("[data-cursor]") ||
        target.closest(".clickable")
      ) {
        dot.style.opacity = "1";
        ring.style.opacity = "1";
        isHovered = false;
        ring.classList.remove("cursor-hover");
        dot.classList.remove("dot-hover");
      }
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    document.addEventListener("mouseover", handleMouseOver);
    document.addEventListener("mouseout", handleMouseOut);

    animFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseout", handleMouseOut);
      cancelAnimationFrame(animFrameId);
    };
  }, []);

  return (
    <div className="custom-cursor-wrapper">
      <div className="cursor-dot" ref={dotRef}></div>
      <div className="cursor-ring" ref={ringRef}></div>
    </div>
  );
};

export default Cursor;
