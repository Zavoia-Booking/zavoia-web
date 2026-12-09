import { resolveGalleryImages } from "@/features/website/components/builder/gallerySelection";
import { heroUsesCover } from "@/features/website/components/builder/preview/shared/util";
import type { BrandDetail, PublicWebsite } from "@/lib/api/marketplace/types";
import { webUrl } from "@/lib/locations/structured-data";

type PagePhoto = { url: string; alt: string };

/** The brand's About photo, then the first photo on one of its public location cards. */
export function brandPagePhoto(brand: BrandDetail): PagePhoto | undefined {
  const hero = webUrl(brand.heroImageUrl, true);
  if (hero) return { url: hero, alt: brand.name };

  for (const location of brand.locations) {
    const url = webUrl(location.featuredImage, true);
    if (url) return { url, alt: location.name || brand.name };
  }
}

/** Only nominate a cover or gallery photo displayed by this published layout. */
export function websitePagePhoto(site: PublicWebsite): PagePhoto | undefined {
  const layout = site.website.pageLayout ?? [];
  if (layout.some(entry => entry.visible && entry.type === "hero" && heroUsesCover(entry.variant))) {
    const url = webUrl(site.website.heroImageUrl, true);
    if (url) return { url, alt: site.identity.name };
  }

  for (const entry of layout) {
    if (entry.type !== "gallery" || !entry.visible) continue;
    for (const image of resolveGalleryImages(entry.config ?? {}, site.locations ?? [])) {
      const url = webUrl(image.src, true);
      if (url) return { url, alt: image.alt || site.identity.name };
    }
  }
}
