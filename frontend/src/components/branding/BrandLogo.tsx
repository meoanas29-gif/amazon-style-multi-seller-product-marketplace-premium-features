interface BrandLogoProps {
  className?: string;
}

export default function BrandLogo({ className = '' }: BrandLogoProps) {
  return (
    <img
      src="/assets/generated/marketplace-logo.dim_512x512.png"
      alt="Marketplace"
      className={className}
    />
  );
}
