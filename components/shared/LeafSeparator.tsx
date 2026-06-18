interface LeafSeparatorProps {
  className?: string;
  /** When true, uses repeat-y for a vertical column separator */
  vertical?: boolean;
}

export default function LeafSeparator({ className = '', vertical = false }: LeafSeparatorProps) {
  if (vertical) {
    return (
      <div
        className={`shrink-0 w-20 lg:w-24 self-stretch min-h-[240px] ${className}`}
        style={{
          backgroundImage: 'url(/leaf-rows-repeat.png)',
          backgroundRepeat: 'repeat-y',
          backgroundPosition: 'center center',
          backgroundSize: '80px auto',
          opacity: 0.85,
        }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className={`w-full h-20 my-8 ${className}`}
      style={{
        backgroundImage: 'url(/leaf-rows-repeat.png)',
        backgroundRepeat: 'repeat-x',
        backgroundPosition: 'center',
        backgroundSize: 'auto 80px',
        opacity: 0.85,
      }}
      aria-hidden="true"
    />
  );
}
