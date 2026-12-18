interface ItiersLogoProps {
  size?: "sm" | "md" | "lg";
}

/**
 * Logo corporativo oficial de Itiers.
 */
export function ItiersLogo({ size = "md" }: ItiersLogoProps) {
  const heightClass =
    size === "lg"
      ? "h-11 sm:h-12"
      : size === "sm"
        ? "h-7 sm:h-8"
        : "h-9 sm:h-10";

  return (
    <div
      className={`relative overflow-hidden shrink-0 select-none aspect-[3.25/1] ${heightClass}`}
      aria-label="Itiers Data Sense"
    >
      <img
        src="/assets/aistudio/Logo_itiers_color_92ff75b7.png"
        alt="Itiers Data Sense"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[235%] w-auto max-w-none pointer-events-none select-none"
        draggable={false}
      />
    </div>
  );
}
