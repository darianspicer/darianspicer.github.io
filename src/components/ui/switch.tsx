import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { cn } from "@/lib/utils";

export interface SwitchProps {
  id?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  "aria-label"?: string;
  className?: string;
}

export function Switch({
  id,
  checked,
  onCheckedChange,
  "aria-label": ariaLabel,
  className,
}: SwitchProps) {
  return (
    <BaseSwitch.Root
      id={id}
      checked={checked}
      onCheckedChange={onCheckedChange}
      aria-label={ariaLabel}
      className={cn(
        "group relative inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <span className="pointer-events-none flex h-6 w-11 items-center rounded-full border border-input bg-surface-elevated p-0.5 transition-colors group-data-[checked]:border-accent group-data-[checked]:bg-accent">
        <BaseSwitch.Thumb className="pointer-events-none block h-4 w-4 rounded-full bg-foreground shadow-sm transition-transform group-data-[checked]:translate-x-5" />
      </span>
    </BaseSwitch.Root>
  );
}
