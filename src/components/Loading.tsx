import { useEffect, useState } from "react";
import "./styles/Loading.css";
import { useLoading } from "../context/LoadingProvider";

const GREETINGS = [
  { text: "Hello", font: "'Geist', 'Inter', sans-serif" },
  { text: "Hallo", font: "'Inter', sans-serif" },
  { text: "Bonjour", font: "'Dancing Script', cursive" },
  { text: "Ciao", font: "'Caveat', cursive" },
  { text: "Hola", font: "'Outfit', sans-serif" },
  { text: "Olá", font: "'Satisfy', cursive" },
  { text: "Namaste", font: "'Great Vibes', cursive" },
  { text: "こんにちは", font: "'DotGothic16', monospace" },
  { text: "Nǐ Hǎo", font: "'Silkscreen', monospace" },
  { text: "Welcome", font: "'DotGothic16', monospace" },
];

const Loading = ({ percent }: { percent: number }) => {
  const { setIsLoading } = useLoading();
  const [index, setIndex] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  // Cycle greetings during load
  useEffect(() => {
    if (index < GREETINGS.length - 1) {
      const timeout = setTimeout(() => {
        setIndex((prev) => prev + 1);
      }, 240);
      return () => clearTimeout(timeout);
    }
  }, [index]);

  // When loading reaches 100% or greetings complete, trigger curtain exit
  useEffect(() => {
    if (percent >= 100 || index >= GREETINGS.length - 1) {
      const exitTimer = setTimeout(() => {
        setIsExiting(true);

        setTimeout(() => {
          import("./utils/initialFX").then((module) => {
            if (module.initialFX) {
              module.initialFX();
            }
            setIsLoading(false);
          });
        }, 800);
      }, 400);

      return () => clearTimeout(exitTimer);
    }
  }, [percent, index, setIsLoading]);

  const currentGreeting = GREETINGS[index];

  return (
    <div className={`multilingual-loader-screen ${isExiting ? "loader-slide-up" : ""}`}>
      <div className="loader-center-content">
        <div
          key={index}
          className="greeting-text"
          style={{ fontFamily: currentGreeting.font }}
        >
          <span className="greeting-bullet">•</span> {currentGreeting.text}
        </div>
      </div>
    </div>
  );
};

export default Loading;

export const setProgress = (setLoading: (value: number) => void) => {
  let percent: number = 0;

  let interval = setInterval(() => {
    if (percent <= 60) {
      let rand = Math.round(Math.random() * 8) + 2;
      percent = Math.min(100, percent + rand);
      setLoading(percent);
    } else {
      clearInterval(interval);
      interval = setInterval(() => {
        percent = Math.min(100, percent + Math.round(Math.random() * 5) + 1);
        setLoading(percent);
        if (percent >= 100) {
          clearInterval(interval);
        }
      }, 80);
    }
  }, 90);

  function clear() {
    clearInterval(interval);
    setLoading(100);
  }

  function loaded() {
    return new Promise<number>((resolve) => {
      clearInterval(interval);
      interval = setInterval(() => {
        if (percent < 100) {
          percent++;
          setLoading(percent);
        } else {
          resolve(percent);
          clearInterval(interval);
        }
      }, 2);
    });
  }
  return { loaded, percent, clear };
};
