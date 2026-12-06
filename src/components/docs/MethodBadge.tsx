export function MethodBadge({
  method,
  size = "sm",
}: {
  method: "GET" | "POST";
  size?: "sm" | "md";
}) {
  const cls =
    method === "POST"
      ? "border-method-post/40 bg-method-post/10 text-method-post"
      : "border-method-get/40 bg-method-get/10 text-method-get";
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded border font-mono font-semibold ${size === "md" ? "px-2 py-0.5 text-xs" : "px-1 text-[9px] leading-4"} ${cls}`}
    >
      {method}
    </span>
  );
}
