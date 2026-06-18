interface LeafSeparatorProps {
  className?: string;
  /** When true, rotates the leaf-rows image 90° for use as a vertical column separator */
  vertical?: boolean;
}

export default function LeafSeparator({ className = '', vertical = false }: LeafSeparatorProps) {
  if (vertical) {
    return (
      <div
        className={`shrink-0 w-32 lg:w-48 self-stretch min-h-[480px] ${className}`}
        style={{
          backgroundImage: 'url(/leaf-rows.png)',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center center',
          backgroundSize: 'contain',
          transform: 'rotate(90deg)',
          opacity: 0.7,
        }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className={`w-full my-8 ${className}`}
      style={{
        height: '160px',
        backgroundImage: 'url(/leaf-rows.png)',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center center',
        backgroundSize: 'contain',
        opacity: 0.7,
      }}
      aria-hidden="true"
    />
  );
}
