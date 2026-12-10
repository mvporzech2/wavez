import { IconWave } from "./icons";

export function Brand({ suffix, label = "Panel" }: { suffix?: string; label?: string }) {
  return (
    <span className="brand">
      <span className="brand-mark">
        <IconWave />
      </span>
      <span>
        <span className="silver">WaveZ</span>
        {label ? ` ${label}` : null}
        {suffix ? <small> {suffix}</small> : null}
      </span>
    </span>
  );
}
