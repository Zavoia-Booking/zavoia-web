import {
  PortableText,
  type PortableTextBlockComponent,
  type PortableTextComponents,
} from "@portabletext/react";
import type { PortableTextBlock } from "@portabletext/types";
import type { CSSProperties, ReactNode } from "react";
import { urlForImage } from "@/sanity/image";
import type { SanityImage } from "@/sanity/types";
import { BLOG_IMAGE_SIZES } from "@/lib/blog/images";
import { ArticleImage } from "./blog-image";
import styles from "./blog-prose.module.css";

export interface PortableTextRendererProps {
  blocks: PortableTextBlock[];
  // Match the article's precomputed ids, including repeated heading text.
  headingIds: Map<string, string>;
  imageSizes?: string;
}

const HEADING_SCROLL_MARGIN = "calc(var(--nav-h) + 28px)";

// Sanity includes the source size in its asset URL and emits a rect parameter
// for an authored crop. Use that exact crop to reserve space without imposing
// a landscape frame on portraits, diagrams or screenshots.
export function imageDimensions(src: string | undefined) {
  if (!src) return undefined;
  const url = new URL(src);
  const dimensions = url.pathname.match(/-(\d+)x(\d+)\.[^/.]+$/);
  if (!dimensions) return undefined;

  const rect = url.searchParams.get("rect")?.split(",").map(Number);
  const width = rect?.length === 4 ? rect[2] : Number(dimensions[1]);
  const height = rect?.length === 4 ? rect[3] : Number(dimensions[2]);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return undefined;
  }
  return { width, height };
}

function bodyImageDimensions(image: SanityImage) {
  return imageDimensions(image.asset ? urlForImage(image).width(1600).url() : undefined);
}

function ArticleFigure({ image, imageSizes, dimensions = bodyImageDimensions(image), side, children }: {
  image: SanityImage;
  imageSizes: string;
  dimensions?: ReturnType<typeof imageDimensions>;
  side?: "left" | "right";
  children?: ReactNode;
}) {
  const ratio = dimensions ? dimensions.width / dimensions.height : undefined;
  const portrait = ratio !== undefined && ratio < 1;
  const compact = portrait || image.display === "screenshot";
  const alt = image.decorative ? "" : image.alt?.trim() || "";
  const frame = (
    <div className={styles.imageFrame}>
      <ArticleImage
        image={image}
        alt={alt}
        sizes={compact ? "auto, (max-width: 480px) 100vw, 480px" : imageSizes}
        maxWidth={2200}
        style={{ width: "100%", height: dimensions ? "100%" : "auto" }}
      />
    </div>
  );
  return (
    <figure
      className={side ? `${styles.figure} ${styles.portraitRow}` : styles.figure}
      data-image-side={side}
      data-compact={compact || undefined}
      style={ratio === undefined ? undefined : { "--figure-ratio": ratio } as CSSProperties}
    >
      {children && <div className={styles.portraitCopy}>{children}</div>}
      {side ? <div className={styles.portraitMedia}>{frame}</div> : frame}
      {image.caption && <figcaption>{image.caption}</figcaption>}
    </figure>
  );
}

function buildComponents(headingIds: Map<string, string>, imageSizes: string): PortableTextComponents {
  const heading = (Tag: "h2" | "h3" | "h4" | "h5" | "h6"): PortableTextBlockComponent =>
    function ArticleHeading({ value, children }) {
      return (
        <Tag
          id={headingIds.get(value._key ?? "")}
          className="txt-balance"
          tabIndex={-1}
          style={{ scrollMarginTop: HEADING_SCROLL_MARGIN }}
        >
          {children}
        </Tag>
      );
    };

  return {
    block: {
      normal: ({ children }) => <p className="txt-pretty">{children}</p>,
      // Older authored H1s become sections beneath the article's own H1.
      h1: heading("h2"),
      h2: heading("h2"),
      h3: heading("h3"),
      h4: heading("h4"),
      h5: heading("h5"),
      h6: heading("h6"),
      blockquote: ({ children }) => (
        <blockquote className="txt-pretty">{children}</blockquote>
      ),
    },
    list: {
      bullet: ({ children }) => <ul>{children}</ul>,
      number: ({ children }) => <ol>{children}</ol>,
    },
    listItem: {
      bullet: ({ children }) => <li>{children}</li>,
      number: ({ children }) => <li>{children}</li>,
    },
    marks: {
      strong: ({ children }) => <strong>{children}</strong>,
      em: ({ children }) => <em>{children}</em>,
      link: ({ value, children }) => {
        const href = (value as { href?: string })?.href ?? "";
        const external = /^https?:\/\//.test(href);
        return (
          <a
            href={href}
            {...(external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
          >
            {children}
          </a>
        );
      },
    },
    types: {
      image: ({ value }) => <ArticleFigure image={value} imageSizes={imageSizes} />,
    },
  };
}

export function PortableTextRenderer({
  blocks,
  headingIds,
  imageSizes = BLOG_IMAGE_SIZES.body,
}: PortableTextRendererProps) {
  const components = buildComponents(headingIds, imageSizes);
  const parts: ReactNode[] = [];
  let unrenderedStart = 0;
  let copyStart = 0;
  let hasCopy = false;
  let pairCount = 0;

  for (const [index, block] of blocks.entries()) {
    if (block?._type === "block" && (block.listItem || !/^h[1-6]$/.test(block.style ?? ""))) {
      hasCopy ||= block.children.some((child) => child._type !== "span" || Boolean(child.text?.trim()));
      continue;
    }

    // Headings and media end the run of copy that can accompany a portrait.
    const dimensions = hasCopy && block?._type === "image" ? bodyImageDimensions(block as SanityImage) : undefined;
    if (dimensions && dimensions.height > dimensions.width) {
      parts.push(
        <PortableText key={`text-${index}`} value={blocks.slice(unrenderedStart, copyStart)} components={components} />,
        <ArticleFigure
          key={block._key ?? `portrait-${index}`}
          image={block as SanityImage}
          dimensions={dimensions}
          imageSizes={imageSizes}
          side={pairCount % 2 === 0 ? "right" : "left"}
        >
          <PortableText value={blocks.slice(copyStart, index)} components={components} />
        </ArticleFigure>,
      );
      unrenderedStart = index + 1;
      pairCount += 1;
    }
    copyStart = index + 1;
    hasCopy = false;
  }

  return (
    <div className={styles.prose}>
      {parts}
      <PortableText value={blocks.slice(unrenderedStart)} components={components} />
    </div>
  );
}
