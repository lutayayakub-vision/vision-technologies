import { useRef, type ImgHTMLAttributes } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

type CinematicPhotoProps = Pick<ImgHTMLAttributes<HTMLImageElement>,
  "src" | "alt" | "width" | "height" | "loading" | "fetchPriority" | "className"
>;

/** A single, restrained camera move; existing parent cards keep their own depth. */
export function CinematicPhoto(props: CinematicPhotoProps) {
  const ref = useRef<HTMLImageElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });
  const reduceMotion = useReducedMotion();

  return (
    <motion.img
      {...props}
      ref={ref}
      data-testid="cinematic-photo"
      initial={false}
      animate={reduceMotion
        ? { scale: 1, y: 0, filter: "brightness(1)" }
        : { scale: inView ? 1.025 : 1.12, y: inView ? 0 : 10, filter: inView ? "brightness(1)" : "brightness(0.88)" }}
      transition={reduceMotion
        ? { duration: 0 }
        : { scale: { duration: 9, ease: [0.16, 1, 0.3, 1] }, y: { duration: 2, ease: "easeOut" }, filter: { duration: 1.4 } }}
    />
  );
}