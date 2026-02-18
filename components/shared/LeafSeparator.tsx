interface LeafSeparatorProps {
  className?: string;
}

export default function LeafSeparator({ className = '' }: LeafSeparatorProps) {
  // Section separator using the leaf rows image
  return (
    <div 
      className={`w-full my-8 ${className}`} 
      style={{ 
        height: '80px',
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
