export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`font-mono font-semibold tracking-tight ${className}`}>
      <span className="text-primary">000</span> Labs
    </span>
  );
}
