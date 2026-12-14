interface StatusPillProps {
  online: boolean;
  label?: string;
}

export function StatusPill({ online, label }: StatusPillProps) {
  const color = online ? '#26A69A' : '#F59E0B';
  const text =
    label ?? (online ? 'RTX 3060 Online · Tunnel' : 'Local GPU Offline');

  return (
    <div
      className="flex items-center gap-2 h-7 px-3 border border-border rounded-[14px] bg-canvas shrink-0"
      title={text}
    >
      <span
        className="w-[7px] h-[7px] rounded-full apex-pulse shrink-0"
        style={{ backgroundColor: color }}
      />
      <span
        className="tabular-nums-mono text-[11px] leading-none whitespace-nowrap"
        style={{ color }}
      >
        {text}
      </span>
    </div>
  );
}
