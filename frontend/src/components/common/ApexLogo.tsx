interface ApexLogoProps {
  size?: number;
}

export function ApexLogo({ size = 22 }: ApexLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M2 21L12 3l10 18h-5.2L12 12.4 7.2 21z" fill="#8B5CF6" />
      <path d="M12 12.4L15 18h-6z" fill="#2962FF" />
    </svg>
  );
}
