"use client";

import { useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { ImageViewer } from "@/components/ui/image-viewer";
import { format } from "@/i18n/format";
import { useTranslation } from "@/i18n/useTranslation";
import styles from "./image-preview.module.css";

export function ImagePreview({ src, alt, cropToFrame, children }: {
  src: string;
  alt: string;
  cropToFrame: boolean;
  children: ReactNode;
}) {
  const { dict } = useTranslation();
  const trigger = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(-1);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={styles.previewTrigger}
        aria-haspopup="dialog"
        title={dict.imageViewer.enlarge}
        onClick={() => setIndex(0)}
      >
        <span className="sr-only">{dict.imageViewer.enlarge} </span>
        {children}
        <span className={styles.expandIcon} aria-hidden="true">
          <Icon name="expand" size={16} />
        </span>
      </button>
      {index === 0 && (
        <ImageViewer
          images={[{ id: src, src, alt }]}
          index={index}
          onIndexChange={setIndex}
          title={alt || dict.common.photo}
          labels={{
            close: dict.business.close,
            previous: dict.locationPage.previousPhoto,
            next: dict.locationPage.nextPhoto,
            position: (photoIndex, count) => format(dict.locationPage.photoPosition, {
              index: String(photoIndex + 1), count: String(count),
            }),
            unavailable: dict.imageViewer.unavailable,
          }}
          getSource={() => trigger.current}
          // A framed cover can crop to a different position than the image in the viewer.
          getSourceRect={cropToFrame ? () => null : undefined}
        />
      )}
    </>
  );
}
