import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Fades content in the first time it scrolls into view.
 * Server-rendered output stays fully visible: the hidden state is only applied
 * after hydration, and reduced-motion visitors never see it at all.
 */
export function ScrollReveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"rest" | "hidden" | "shown">("rest");

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) {
      setPhase("shown");
      return;
    }
    setPhase("hidden");
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setPhase("shown");
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const classes = ["scroll-reveal"];
  if (phase === "hidden") classes.push("scroll-reveal-hidden");
  if (phase === "shown") classes.push("scroll-reveal-shown");
  if (className) classes.push(className);

  return (
    <div ref={ref} className={classes.join(" ")}>
      {children}
    </div>
  );
}
