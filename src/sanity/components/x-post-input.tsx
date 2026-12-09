"use client";

import { useState } from "react";
import { useEditState, useFormValue, type TextInputProps } from "sanity";
import { X_POST_LIMIT, xIntentUrl, xPostLength } from "@/lib/blog/x-post";
import { DEFAULT_SITE_URL } from "@/lib/site";

type PublishedPost = {
  publishedAt?: string;
  slug?: { en?: { current?: string } };
};

/**
 * The X post field in the Studio: the usual text box, the length X will count,
 * and a link that opens X with the post and the article address filled in.
 * The link appears only once the article is live, so it can never point at a
 * page that does not exist yet.
 */
export function XPostInput(props: TextInputProps) {
  const documentId = useFormValue(["_id"]);
  const publishedId = typeof documentId === "string" ? documentId.replace(/^drafts\./, "") : "";
  const published = useEditState(publishedId, "post").published as PublishedPost | null;
  const [openedAt] = useState(() => Date.now());

  const text = typeof props.value === "string" ? props.value.trim() : "";
  const length = xPostLength(text);
  const tooLong = length > X_POST_LIMIT;

  const slug = published?.slug?.en?.current?.trim();
  const publishedAt = published?.publishedAt ? Date.parse(published.publishedAt) : NaN;

  let unavailable = "";
  if (!text) unavailable = "Write the post to get the link.";
  else if (tooLong) unavailable = "Shorten the post to get the link.";
  else if (!published || !slug) unavailable = "The link appears once the article is published.";
  else if (!Number.isFinite(publishedAt) || publishedAt > openedAt) unavailable = "The link appears once the publication date has passed.";

  // Always the public site: an X post must never link to a staging or local address.
  const href = unavailable ? undefined : xIntentUrl(text, `${DEFAULT_SITE_URL}/blog/${slug}`);

  return (
    <div style={{ display: "grid", gap: 8 }}>
      {props.renderDefault(props)}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12, fontSize: 13, lineHeight: 1.4 }}>
        <span style={tooLong ? { color: "#c0392b", fontWeight: 600 } : { opacity: 0.7 }}>
          {text ? `${length} of ${X_POST_LIMIT} characters, link included` : `Up to ${X_POST_LIMIT} characters, link included`}
        </span>
        {href ? (
          <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: "inherit", fontWeight: 600, textDecoration: "underline" }}>
            Post on X
          </a>
        ) : (
          <span style={{ opacity: 0.7 }}>{unavailable}</span>
        )}
      </div>
    </div>
  );
}
