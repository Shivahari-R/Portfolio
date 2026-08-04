import { useEffect, useRef } from "react";
import "./styles/Career.css";
import { config } from "../config";

const getDisplayYear = (period: string) => {
  if (period.includes("Present")) return "2024 - PRESENT";
  return period.toUpperCase();
};

const TILTS = [
  "rotate(-3.5deg)",
  "rotate(3deg)",
  "rotate(-2.5deg)",
  "rotate(3.5deg)",
  "rotate(-2deg)",
  "rotate(2.5deg)",
];

const ALIGNS = [
  "align-left",
  "align-right",
  "align-center-left",
  "align-center-right",
  "align-left",
  "align-right",
];

const Career = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );

    const cards = containerRef.current?.querySelectorAll(".stagger-card");
    cards?.forEach((card) => observer.observe(card));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="career-section section-container" id="career" ref={containerRef}>
      {/* Background Watermark */}
      <div className="career-watermark">
        <span>EXPERIENCE</span>
      </div>

      <div className="career-container">
        <h2 className="career-heading">
          <span>Experience</span>
        </h2>

        <div className="stagger-cards-grid">
          {config.experiences.map((exp, index) => {
            const tilt = TILTS[index % TILTS.length];
            const alignClass = ALIGNS[index % ALIGNS.length];
            const cardNum = `[0${index + 1}]`;

            return (
              <div
                key={index}
                className={`stagger-card ${alignClass}`}
                style={{ "--tilt": tilt } as React.CSSProperties}
              >
                <div className="stagger-card-inner">
                  <div className="card-top-header">
                    <span className="card-period">{getDisplayYear(exp.period)}</span>
                    <span className="card-index-badge">{cardNum}</span>
                  </div>

                  <h3 className="card-title">{exp.position.toUpperCase()}</h3>

                  <p className="card-desc">{exp.description}</p>

                  <div className="card-tech-row">
                    {exp.technologies.map((tech, tIdx) => (
                      <span key={tIdx} className="card-tech-pill">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Career;
