import fullLogoLight from "@/assets/pravixo-full-name.png";
import fullLogoDark from "@/assets/pravixo-full-name-dark.png";
import pLogoImg from "@/assets/pravixo-p-logo.png";

export function PravixoMark({ className = "h-8 w-auto", ...props }) {
  return (
    <img
      src={pLogoImg}
      alt="Pravixo"
      className={`object-contain select-none ${className}`}
      {...props}
    />
  );
}

export function PravixoLogo({
  className = "h-8 w-auto",
  showWordmark = true,
  ...props
}) {
  if (!showWordmark) {
    return <PravixoMark className={className} {...props} />;
  }

  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`} {...props}>
      <img
        src={pLogoImg}
        alt="Pravixo"
        className="h-full w-auto object-contain shrink-0"
      />
      <span className="h-full w-[1.5px] bg-[#111111]/25 dark:bg-white/25 shrink-0" />
      <img
        src={fullLogoLight}
        alt="Pravixo"
        className="h-full w-auto object-contain dark:hidden shrink-0"
      />
      <img
        src={fullLogoDark}
        alt="Pravixo"
        className="hidden h-full w-auto object-contain dark:block shrink-0"
      />
    </span>
  );
}

export default PravixoLogo;
