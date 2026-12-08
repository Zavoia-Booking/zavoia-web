import type { SanityImage } from "@/sanity/types";
import { blogImageUrl, getBlogImageProps, type BlogImageOptions } from "@/lib/blog/images";
import { Img, type ImgProps } from "@/components/ui/image";
import { ImagePreview } from "./image-preview";

type BlogImageProps = Omit<ImgProps, "src" | "srcSet" | "sizes" | "alt" | "width" | "height"> & BlogImageOptions & {
  image?: SanityImage;
};

/** Keep the shared image feedback while delivering Next/Sanity responsive URLs. */
export function BlogImage({ image, alt, sizes, maxWidth, aspectRatio, loading, fetchPriority, ...rest }: BlogImageProps) {
  const responsive = getBlogImageProps(image, { alt, sizes, maxWidth, aspectRatio, loading, fetchPriority });
  return <Img {...responsive} {...rest} alt={alt} sizes={sizes} />;
}

/** Article covers and inline figures share the same full-screen viewer. */
export function ArticleImage({ cropToFrame = false, ...props }: BlogImageProps & { cropToFrame?: boolean }) {
  const fullImage = blogImageUrl(props.image, { width: 2200 });
  const preview = (
    <BlogImage {...props} style={{ ...props.style, objectFit: cropToFrame ? "cover" : "contain" }} />
  );
  if (!fullImage) return preview;

  return (
    <ImagePreview src={fullImage.url} alt={props.alt} cropToFrame={cropToFrame}>
      {preview}
    </ImagePreview>
  );
}
