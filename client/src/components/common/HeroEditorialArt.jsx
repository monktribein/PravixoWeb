import { motion } from "motion/react";
import womanImg from "@/assets/bauhaus/woman.png";
import beamImg from "@/assets/bauhaus/beam.png";
import spotlightImg from "@/assets/bauhaus/spotlight.png";

export function HeroEditorialArt({ className = "w-full h-auto" }) {
  return (
    <div
      className={`relative w-full h-[310px] sm:h-[400px] lg:h-[460px] select-none overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {/* Broadcast yellow/red beam only (clipped to hide duplicate megaphone) */}
      <motion.img
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        src={beamImg}
        alt=""
        style={{ clipPath: "polygon(30% 35%, 88% 0%, 88% 52%, 37% 55%)" }}
        className="pointer-events-none absolute -top-2 sm:-top-4 left-[20%] sm:left-[21%] w-64 sm:w-80 lg:w-[370px] object-contain mix-blend-multiply dark:mix-blend-normal"
      />

      {/* Woman with megaphone */}
      <motion.img
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        src={womanImg}
        alt=""
        className="pointer-events-none absolute bottom-0 left-[2%] sm:left-[3%] w-56 sm:w-80 lg:w-[350px] object-contain mix-blend-multiply dark:mix-blend-normal z-10"
      />

      {/* Crimson ground wave under spotlight */}
      <div className="pointer-events-none hidden sm:block absolute bottom-0 right-0 h-8 w-48 rounded-tl-full bg-[#BC1224]" />

      {/* Spotlight lamp + pedestal + sphere on right */}
      <motion.img
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.15 }}
        src={spotlightImg}
        alt=""
        className="pointer-events-none absolute bottom-1 sm:bottom-2 right-0 w-48 sm:w-72 lg:w-[310px] object-contain mix-blend-multiply dark:mix-blend-normal z-10"
      />
    </div>
  );
}

export default HeroEditorialArt;
