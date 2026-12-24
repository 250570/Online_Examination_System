import { useState } from "react";
import { uploadUrl } from "../../utils/urls";

const sizes = {
  sm: "h-8 w-8 text-xs",
  md: "h-12 w-12 text-base",
  lg: "h-24 w-24 text-3xl",
};

export default function Avatar({ user, size = "md" }) {
  const [failedPath, setFailedPath] = useState(null);
  const showImage = Boolean(user?.avatar_path && failedPath !== user.avatar_path);

  const initials = (user?.name || "U")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  if (showImage) {
    return (
      <img
        src={uploadUrl(user.avatar_path)}
        alt={`${user?.name || "User"} profile picture`}
        loading="lazy"
        decoding="async"
        onError={() => setFailedPath(user.avatar_path)}
        className={`shrink-0 rounded-full border border-slate-200 object-cover ${sizes[size]}`}
      />
    );
  }

  return (
    <div
      aria-label={`${user?.name || "User"} profile picture`}
      className={`flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700 ${sizes[size]}`}
    >
      {initials}
    </div>
  );
}
