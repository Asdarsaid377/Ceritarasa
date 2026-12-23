type Props = {
  className?: string;
};

// Ikon koin dari sistem desain (canvas → Beranda, pil saldo di header)
export function CoinIcon({ className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.5 8v8M14.5 8 10 12l4.5 4" />
    </svg>
  );
}
