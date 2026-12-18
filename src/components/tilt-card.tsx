import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";

export function TiltCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);
  const springX = useSpring(pointerX, { stiffness: 220, damping: 24, mass: 0.5 });
  const springY = useSpring(pointerY, { stiffness: 220, damping: 24, mass: 0.5 });
  const rotateX = useTransform(springY, [-0.5, 0.5], [7, -7]);
  const rotateY = useTransform(springX, [-0.5, 0.5], [-7, 7]);
  const glow = useMotionTemplate`radial-gradient(26rem circle at ${glowX}% ${glowY}%, color-mix(in oklab, var(--primary) 24%, transparent), transparent 62%)`;

  const move = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    pointerX.set(x - 0.5);
    pointerY.set(y - 0.5);
    glowX.set(x * 100);
    glowY.set(y * 100);
  };

  const leave = () => {
    pointerX.set(0);
    pointerY.set(0);
    glowX.set(50);
    glowY.set(50);
  };

  return (
    <motion.div
      onPointerMove={move}
      onPointerLeave={leave}
      whileHover={reduceMotion ? { y: 0 } : { y: -5 }}
      whileTap={reduceMotion ? { scale: 1 } : { scale: 0.99 }}
      style={{
        rotateX: reduceMotion ? 0 : rotateX,
        rotateY: reduceMotion ? 0 : rotateY,
        transformPerspective: 900,
        transformStyle: "preserve-3d",
      }}
      className={`glass group relative overflow-hidden rounded-3xl ${className}`}
    >
      <motion.div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: glow }}
      />
      <div className="relative h-full">{children}</div>
    </motion.div>
  );
}
