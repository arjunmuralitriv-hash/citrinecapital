/** Plain formatting tags a listing description may use; none may carry attributes. */
const TAGS = "p|br|strong|em|b|i|ul|ol|li|h3|h4|blockquote";
const KEEP = new RegExp(`&lt;(/?)(${TAGS})\\s*/?&gt;`, "gi");

/**
 * Makes staff-written description HTML safe to render: every < and > is escaped, then only bare allowlisted
 * tags (no attributes, so no on* handlers, href or style) are turned back into markup. Entities such as &amp; stay.
 */
export const safeHtml = (html: string) =>
  html.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(KEEP, (_, close: string, tag: string) => `<${close}${tag.toLowerCase()}>`);
