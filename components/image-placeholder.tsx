type ImagePlaceholderProps = {
  label: string;
  className?: string;
};

export function ImagePlaceholder({ label, className = "" }: ImagePlaceholderProps) {
  return (
    <div className={`image-placeholder ${className}`} aria-label={`${label} image placeholder`}>
      <span>{label}</span>
    </div>
  );
}
