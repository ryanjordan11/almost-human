import { cn } from "@/lib/utils";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type InfiniteSliderProps = {
  children: ReactNode;
  gap?: number;
  speed?: number;
  speedOnHover?: number;
  direction?: "horizontal" | "vertical";
  reverse?: boolean;
  className?: string;
};

export function InfiniteSlider({
  children,
  gap = 16,
  speed = 40,
  speedOnHover,
  direction = "horizontal",
  reverse = false,
  className,
}: InfiniteSliderProps) {
  const measureRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(0);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const el = measureRef.current;
    if (!el) return;
    const update = () => {
      setSize(direction === "horizontal" ? el.scrollWidth / 2 : el.scrollHeight / 2);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [direction, children]);

  const currentSpeed = hovering && speedOnHover ? speedOnHover : speed;
  const duration = size > 0 ? size / Math.max(currentSpeed, 1) : 20;
  const vertical = direction === "vertical";

  const style = {
    gap: `${gap}px`,
    flexDirection: vertical ? "column" : "row",
    ["--slider-distance" as string]: `${size}px`,
    ["--slider-duration" as string]: `${duration}s`,
    animationName: size > 0 ? (vertical ? "infinite-slider-y" : "infinite-slider-x") : "none",
    animationDuration: `${duration}s`,
    animationTimingFunction: "linear",
    animationIterationCount: "infinite",
    animationDirection: reverse ? "reverse" : "normal",
  } as CSSProperties;

  return (
    <div
      className={cn("overflow-hidden", className)}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      <style>{`
        @keyframes infinite-slider-x {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(calc(-1 * var(--slider-distance)), 0, 0); }
        }
        @keyframes infinite-slider-y {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(0, calc(-1 * var(--slider-distance)), 0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .infinite-slider-track { animation: none !important; }
        }
      `}</style>
      <div ref={measureRef} className="infinite-slider-track flex w-max will-change-transform" style={style}>
        {children}
        {children}
      </div>
    </div>
  );
}
