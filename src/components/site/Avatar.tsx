import { AvatarPlaceholder } from "./Decor";
import type { Settings } from "@/lib/types";

/** Foto profil dari pengaturan; bila belum ada, tampil placeholder ilustratif netral. */
export function Avatar({ s, className = "" }: { s: Settings; className?: string }) {
  if (s.profilePhoto) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={s.profilePhoto}
        alt={s.profilePhotoAlt || `Foto profil ${s.ownerName}`}
        className={`object-cover ${className}`}
        loading="eager"
        decoding="async"
      />
    );
  }
  return <AvatarPlaceholder className={className} />;
}
