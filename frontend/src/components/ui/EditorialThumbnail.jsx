import { memo, useState } from "react";

const EditorialThumbnail = ({
  src,
  alt,
  fit = "cover",
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);
  const fallbackSrc = "/images/placeholders/content-placeholder.svg";
  const resolvedSrc = failed || !src ? fallbackSrc : src;
  const webpSrc =
    !failed &&
    typeof resolvedSrc === "string" &&
    resolvedSrc.startsWith("/images/") &&
    resolvedSrc.endsWith(".png")
      ? resolvedSrc.replace(/\.png$/i, ".webp")
      : "";

  return (
    <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-black/[0.08] bg-slate-100 sm:h-[84px] sm:w-36 dark:border-white/[0.08] dark:bg-[#0b0d14]">
      <picture>
        {webpSrc ? <source srcSet={webpSrc} type="image/webp" /> : null}
        <img
          src={resolvedSrc}
          alt={alt}
          width={144}
          height={84}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(true)}
          className={`h-full w-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] ${
            fit === "contain" ? "object-contain p-1" : "object-cover object-center"
          }`}
        />
      </picture>
    </div>
  );
};

export default memo(EditorialThumbnail);
