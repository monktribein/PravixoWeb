import { motion } from "motion/react";
import womanMegaphoneImg from "@/assets/bauhaus/woman-megaphone.png";
import spotlightImg from "@/assets/bauhaus/spotlight.png";

export function HeroEditorialArt({ className = "w-full h-auto", hideSpotlight = false }) {
  return (
    <div
      className={`relative w-full h-[320px] sm:h-[420px] lg:h-[470px] xl:h-[500px] select-none overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {/* Woman with megaphone & Bauhaus beam */}
      <motion.img
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        src={womanMegaphoneImg}
        alt=""
        className="pointer-events-none absolute -bottom-[5px] left-0 sm:left-[2%] lg:-left-2 xl:-left-10 w-[300px] sm:w-[430px] lg:w-[490px] xl:w-[515px] max-w-none object-contain z-10"
      />

      {/* Mobile/tablet fallback spotlight (hidden on xl+ where outer right-edge spotlight renders flush to screen) */}
      <div className={hideSpotlight ? "xl:hidden" : ""}>
        <motion.img
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.15 }}
          src={spotlightImg}
          alt=""
          className="pointer-events-none absolute -bottom-2.5 right-0 w-44 sm:w-64 object-contain mix-blend-multiply dark:mix-blend-normal z-10"
        />
      </div>
    </div>
  );
}

export default HeroEditorialArt;
