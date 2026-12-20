import sanitizeHtml from "sanitize-html";

export function sanitizeNewsImageUrl(input: string) {
  const value = input.trim();
  if (!value || /[\s\\\u0000-\u001f]/.test(value)) return "";
  if (/^\/(?!\/)/.test(value)) return value;
  try {
    const url = new URL(value);
    return /^https?:$/.test(url.protocol) && !url.username && !url.password ? url.href : "";
  } catch {
    return "";
  }
}

export function sanitizeNewsHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: ["a", "b", "blockquote", "br", "em", "figcaption", "figure", "h2", "h3", "hr", "i", "img", "li", "ol", "p", "span", "strong", "u", "ul"],
    allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt", "title", "class", "loading", "decoding"], figure: ["class"], span: ["style"] },
    allowedClasses: { figure: ["news-image-align-left", "news-image-align-center", "news-image-align-right"], img: ["news-image-size-small", "news-image-size-medium", "news-image-size-large", "news-image-size-full"] },
    allowedStyles: { span: { "font-size": [/^(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em|%)$/], "text-align": [/^(left|right|center|justify)$/] } },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https"] },
    allowProtocolRelative: false,
    nonTextTags: ["script", "style", "iframe", "object", "textarea", "option"],
    transformTags: {
      h1: "h2",
      div: "p",
      a: (tagName, attrs) => ({ tagName, attribs: { ...(attrs.href ? { href: attrs.href } : {}), ...(attrs.target === "_blank" ? { target: "_blank", rel: "noopener noreferrer" } : {}) } }),
      img: (tagName, attrs) => ({ tagName, attribs: { ...attrs, src: sanitizeNewsImageUrl(attrs.src || ""), alt: (attrs.alt || "").slice(0, 160), loading: "lazy", decoding: "async" } }),
    },
    exclusiveFilter: frame => (frame.tag === "img" && !frame.attribs.src) || (frame.tag === "a" && !frame.attribs.href ? "excludeTag" : false),
  });
}
