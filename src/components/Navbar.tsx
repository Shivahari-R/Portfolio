import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import Lenis from "lenis";
import "./styles/Navbar.css";

gsap.registerPlugin(ScrollTrigger);
export let lenis: Lenis | null = null;

const Navbar = () => {
  useEffect(() => {
    // Initialize Lenis smooth scroll
    lenis = new Lenis({
      duration: 1.7,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1.7,
      touchMultiplier: 2,
      infinite: false,
    });

    lenis.stop();

    function raf(time: number) {
      lenis?.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Handle navigation links click
    const links = document.querySelectorAll(".dock-item");
    links.forEach((elem) => {
      let element = elem as HTMLAnchorElement;
      element.addEventListener("click", (e) => {
        let currentElem = e.currentTarget as HTMLAnchorElement;
        let section = currentElem.getAttribute("data-href");
        if (section && lenis) {
          e.preventDefault();
          const target = document.querySelector(section) as HTMLElement;
          if (target) {
            lenis.scrollTo(target, {
              offset: 0,
              duration: 1.5,
            });
          }
        }
      });
    });

    // Handle auto-hide navbar on scroll down
    let lastScrollY = window.scrollY;
    let isHidden = false;

    const hideNav = () => {
      const headerEl = document.querySelector(".header");
      if (headerEl && !isHidden) {
        headerEl.classList.add("nav-hidden");
        isHidden = true;
      }
    };

    const showNav = () => {
      const headerEl = document.querySelector(".header");
      if (headerEl && isHidden) {
        headerEl.classList.remove("nav-hidden");
        isHidden = false;
      }
    };

    if (lenis) {
      lenis.on("scroll", (e: { scroll: number; direction: number }) => {
        const scrollY = e.scroll ?? window.scrollY;
        if (scrollY > 60 && e.direction === 1) {
          hideNav();
        } else if (e.direction === -1 || scrollY <= 30) {
          showNav();
        }
      });
    }

    const onWinScroll = () => {
      const scrollY = window.scrollY;
      if (scrollY > 60 && scrollY > lastScrollY) {
        hideNav();
      } else if (scrollY < lastScrollY || scrollY <= 30) {
        showNav();
      }
      lastScrollY = scrollY;
    };
    window.addEventListener("scroll", onWinScroll, { passive: true });

    const onResize = () => {
      lenis?.resize();
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("scroll", onWinScroll);
      window.removeEventListener("resize", onResize);
      lenis?.destroy();
    };
  }, []);

  return (
    <>
      <div className="header glass-dock">
        <div className="dock-nav">
          {/* Home Icon */}
          <a
            data-href="#landingDiv"
            href="#landingDiv"
            className="dock-item"
            data-cursor="disable"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <span className="dock-tooltip">Home</span>
          </a>

          {/* Plus / About Icon */}
          <a
            data-href="#about"
            href="#about"
            className="dock-item"
            data-cursor="disable"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="16" />
              <line x1="8" y1="12" x2="16" y2="12" />
            </svg>
            <span className="dock-tooltip">About</span>
          </a>

          {/* Chart / Work Icon */}
          <a
            data-href="#work"
            href="#work"
            className="dock-item"
            data-cursor="disable"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="3" ry="3" />
              <line x1="8" y1="16" x2="8" y2="10" />
              <line x1="12" y1="16" x2="12" y2="7" />
              <line x1="16" y1="16" x2="16" y2="13" />
            </svg>
            <span className="dock-tooltip">Work</span>
          </a>

          {/* Search / Contact Icon */}
          <a
            data-href="#contact"
            href="#contact"
            className="dock-item"
            data-cursor="disable"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span className="dock-tooltip">Contact</span>
          </a>
        </div>
      </div>

      <div className="landing-circle1"></div>
      <div className="landing-circle2"></div>
      <div className="nav-fade"></div>
    </>
  );
};

export default Navbar;
