export function Logo({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeCls = { sm: "w-8 h-8", md: "w-10 h-10", lg: "w-14 h-14" }[size];
  return (
    <img
      src="/almost-human-logoi.png"
      alt="Almost Human"
      className={`block ${sizeCls} ${className}`}
      width={40}
      height={40}
    />
  );
}
