import { useState, type ImgHTMLAttributes } from "react";

const placeholder = "/assets/image-unavailable.svg";
type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & { src?: string | null };

export function ResilientImage({ src, onError, ...props }: Props) {
  const [failed, setFailed] = useState<string>();
  const hasSource = !!src && failed !== src;
  return (
    <img
      {...props}
      src={hasSource ? src : placeholder}
      onError={(event) => {
        if (hasSource) setFailed(src);
        onError?.(event);
      }}
    />
  );
}
