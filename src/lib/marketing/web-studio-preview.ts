import { dictionaries } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/locales";
import { SITE_URL } from "@/lib/site";

/** The Mira Spa example shown in the Web Studio setup walkthrough. */
export function studioEditorImage(locale: Locale) {
  return {
    src: `/images/web-studio/setup-editor-${locale}.webp`,
    width: 2560,
    height: 1440,
    alt: dictionaries[locale].webStudio.setup.editorAlt,
  };
}

export function studioPreviewImage(locale: Locale) {
  const { src, ...image } = studioEditorImage(locale);
  return { ...image, url: `${SITE_URL}${src}`, type: "image/webp" };
}
