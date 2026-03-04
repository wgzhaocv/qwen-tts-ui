export function StepBadge({ step, label }: { step: number; label: string }) {
  return (
    <div className="flex items-center gap-3 mb-3">
      <span className="flex items-center justify-center h-7 w-7 rounded-full bg-primary text-primary-foreground text-sm font-bold shrink-0">
        {step}
      </span>
      <h3 className="text-lg font-semibold">{label}</h3>
    </div>
  );
}
