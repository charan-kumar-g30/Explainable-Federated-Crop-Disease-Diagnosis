import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface SEOProps {
  title: string;
  description: string;
  canonicalPath?: string;
  ogType?: "website" | "article";
  image?: string;
  noIndex?: boolean;
  breadcrumbs?: BreadcrumbItem[];
}

const DOMAIN = "https://xfedcrop.ai";

export function SEO({
  title,
  description,
  canonicalPath,
  ogType = "website",
  image = `${DOMAIN}/social-preview.png`,
  noIndex = false,
  breadcrumbs,
}: SEOProps) {
  const location = useLocation();

  useEffect(() => {
    // 1. Set Title
    document.title = title;

    // Helper to update or create meta tags
    const setMeta = (attrName: "name" | "property", key: string, content: string) => {
      let tag = document.querySelector(`meta[${attrName}="${key}"]`);
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute(attrName, key);
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", content);
    };

    // 2. Meta Description
    setMeta("name", "description", description);

    // 3. Robots
    setMeta("name", "robots", noIndex ? "noindex, nofollow" : "index, follow");

    // 4. Canonical Tag
    const resolvedPath = canonicalPath !== undefined ? canonicalPath : location.pathname;
    const cleanUrl = `${DOMAIN}${resolvedPath === "/" ? "" : resolvedPath}`;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", cleanUrl);

    // 5. OpenGraph
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", cleanUrl);
    setMeta("property", "og:type", ogType);
    setMeta("property", "og:image", image);
    setMeta("property", "og:site_name", "XFedCrop");

    // 6. Twitter Cards
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", image);

    // 7. Dynamic BreadcrumbList JSON-LD Schema
    const scriptId = "dynamic-breadcrumb-schema";
    let scriptTag = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (breadcrumbs && breadcrumbs.length > 0) {
      if (!scriptTag) {
        scriptTag = document.createElement("script");
        scriptTag.id = scriptId;
        scriptTag.type = "application/ld+json";
        document.head.appendChild(scriptTag);
      }
      const schemaData = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.name,
          item: crumb.url.startsWith("http") ? crumb.url : `${DOMAIN}${crumb.url}`,
        })),
      };
      scriptTag.text = JSON.stringify(schemaData);
    } else if (scriptTag) {
      scriptTag.remove();
    }
  }, [title, description, canonicalPath, ogType, image, noIndex, breadcrumbs, location.pathname]);

  return null;
}
