"use client";

import Image from "next/image";

type SmartImageProps = {
  src: string;
  alt: string;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
};

/**
 * Gambar yang bisa menampilkan dua sumber:
 * - Ilustrasi statis di /public → dioptimasi lewat next/image.
 * - Foto pemilik yang diunggah ke /api/media/... → ditampilkan apa adanya
 *   (endpoint ini dilayani langsung oleh server, bukan oleh optimizer Next).
 */
export function SmartImage({ src, alt, className, fill, width, height, sizes, priority }: SmartImageProps) {
  const isUpload = src.startsWith("/api/media/");
  if (isUpload) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={className} loading={priority ? "eager" : "lazy"} decoding="async" />;
  }
  return (
    <Image
      src={src}
      alt={alt}
      className={className}
      {...(fill ? { fill: true } : { width: width ?? 1200, height: height ?? 800 })}
      {...(sizes ? { sizes } : {})}
      {...(priority ? { priority: true } : {})}
    />
  );
}
