import { initials } from "@/lib/experts";

const sizes = {
  md: "h-14 w-14 text-lg",
  lg: "h-20 w-20 text-2xl",
  xl: "h-32 w-32 text-4xl sm:h-40 sm:w-40 sm:text-5xl",
} as const;

/** Photo if the admin added one, otherwise the expert's initials. The name is always shown next to it. */
export function ExpertAvatar({
  name,
  url,
  size = "md",
}: {
  name: string;
  url: string | null;
  size?: keyof typeof sizes;
}) {
  const box = `${sizes[size]} shrink-0 rounded-full`;
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        className={`${box} bg-orange-100 object-cover ring-2 ring-white`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${box} flex items-center justify-center bg-gradient-to-br from-orange-100 to-orange-200 font-bold text-orange-800 ring-2 ring-white`}
    >
      {initials(name)}
    </span>
  );
}
