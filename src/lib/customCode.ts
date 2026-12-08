// Splits the "Custom Header / Footer Scripts" HTML from the CMS into its top-level tags so they
// can be server-rendered as real elements (React can't output a raw HTML string into <head>).

export type CustomTag =
  | { kind: "element"; tag: "script" | "style" | "noscript"; attrs: Record<string, string | true>; content: string }
  | { kind: "element"; tag: "meta" | "link" | "base"; attrs: Record<string, string | true> }
  | { kind: "raw"; html: string };

const RAW_TEXT = ["script", "style", "noscript"] as const;
const VOID = ["meta", "link", "base"] as const;
// Elements that never have a closing tag, for tracking nesting inside raw HTML chunks
const HTML_VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
// Elements whose content is text, so a "<" inside them doesn't start a tag
const HTML_RAW_TEXT = new Set(["script", "style", "noscript", "textarea", "title", "template"]);

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decodeEntities(value: string) {
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === "#") {
      const n = code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : match;
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

// Reads a start tag beginning at `start` ("<name ..."); returns its name, attributes and the index after ">"
function readStartTag(html: string, start: number) {
  const nameMatch = /^<([a-zA-Z][\w:-]*)/.exec(html.slice(start));
  if (!nameMatch) return null;
  const name = nameMatch[1].toLowerCase();
  const attrs: Record<string, string | true> = {};
  let i = start + nameMatch[0].length;
  let selfClosing = false;

  while (i < html.length) {
    while (i < html.length && /\s/.test(html[i])) i++;
    if (html[i] === ">") return { name, attrs, end: i + 1, selfClosing };
    if (html[i] === "/") { selfClosing = true; i++; continue; }

    const attrMatch = /^[^\s"'>\/=]+/.exec(html.slice(i));
    if (!attrMatch) { i++; continue; }
    const attrName = attrMatch[0];
    i += attrName.length;
    selfClosing = false;

    let j = i;
    while (j < html.length && /\s/.test(html[j])) j++;
    if (html[j] !== "=") { attrs[attrName] = true; continue; }
    j++;
    while (j < html.length && /\s/.test(html[j])) j++;

    const quote = html[j];
    let value: string;
    if (quote === '"' || quote === "'") {
      const close = html.indexOf(quote, j + 1);
      value = html.slice(j + 1, close === -1 ? html.length : close);
      i = close === -1 ? html.length : close + 1;
    } else {
      const unquoted = /^[^\s>]*/.exec(html.slice(j))![0];
      value = unquoted;
      i = j + unquoted.length;
    }
    attrs[attrName] = decodeEntities(value);
  }
  return { name, attrs, end: html.length, selfClosing };
}

// Index of the "</name ...>" that closes a raw-text element, and the index after it
function findClose(html: string, from: number, name: string) {
  const re = new RegExp(`</${name}\\s*>`, "ig");
  re.lastIndex = from;
  const m = re.exec(html);
  return m ? { contentEnd: m.index, end: m.index + m[0].length } : { contentEnd: html.length, end: html.length };
}

export function parseCustomCode(html: string | null | undefined): CustomTag[] {
  if (!html?.trim()) return [];
  const out: CustomTag[] = [];
  let raw = "";
  let depth = 0; // nesting inside a raw HTML chunk; only depth-0 script/meta/... are split out
  let i = 0;

  const flushRaw = () => {
    if (raw.trim()) out.push({ kind: "raw", html: raw.trim() });
    raw = "";
  };

  while (i < html.length) {
    if (html.startsWith("<!--", i)) {
      const close = html.indexOf("-->", i + 4);
      i = close === -1 ? html.length : close + 3;
      continue;
    }

    if (html[i] === "<" && html[i + 1] === "/") {
      const close = html.indexOf(">", i);
      const end = close === -1 ? html.length : close + 1;
      raw += html.slice(i, end);
      depth = Math.max(0, depth - 1);
      i = end;
      continue;
    }

    const tag = html[i] === "<" ? readStartTag(html, i) : null;
    if (!tag) {
      raw += html[i];
      i++;
      continue;
    }

    if (depth === 0 && (RAW_TEXT as readonly string[]).includes(tag.name)) {
      flushRaw();
      const { contentEnd, end } = findClose(html, tag.end, tag.name);
      out.push({
        kind: "element",
        tag: tag.name as (typeof RAW_TEXT)[number],
        attrs: tag.attrs,
        content: html.slice(tag.end, contentEnd),
      });
      i = end;
      continue;
    }

    if (depth === 0 && (VOID as readonly string[]).includes(tag.name)) {
      flushRaw();
      out.push({ kind: "element", tag: tag.name as (typeof VOID)[number], attrs: tag.attrs });
      i = tag.end;
      continue;
    }

    // Any other HTML stays as written, as part of a raw chunk
    if (HTML_RAW_TEXT.has(tag.name)) {
      const { end } = findClose(html, tag.end, tag.name);
      raw += html.slice(i, end);
      i = end;
      continue;
    }
    raw += html.slice(i, tag.end);
    if (!tag.selfClosing && !HTML_VOID.has(tag.name)) depth++;
    i = tag.end;
  }

  flushRaw();
  return out;
}

// HTML attribute names → React prop names
const REACT_NAMES: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  charset: "charSet",
  crossorigin: "crossOrigin",
  "http-equiv": "httpEquiv",
  nomodule: "noModule",
  referrerpolicy: "referrerPolicy",
  fetchpriority: "fetchPriority",
  hreflang: "hrefLang",
  imagesizes: "imageSizes",
  imagesrcset: "imageSrcSet",
  itemprop: "itemProp",
  itemscope: "itemScope",
  itemtype: "itemType",
  itemid: "itemID",
  itemref: "itemRef",
  tabindex: "tabIndex",
  accesskey: "accessKey",
  contenteditable: "contentEditable",
  spellcheck: "spellCheck",
  autofocus: "autoFocus",
};

// Boolean attributes: present (with any value) means true
const BOOLEANS = new Set(["async", "defer", "noModule", "hidden", "disabled", "blocking", "itemScope", "autoFocus"]);

function styleToObject(style: string) {
  const out: Record<string, string> = {};
  for (const decl of style.split(";")) {
    const colon = decl.indexOf(":");
    if (colon === -1) continue;
    const prop = decl.slice(0, colon).trim();
    const value = decl.slice(colon + 1).trim();
    if (!prop) continue;
    out[prop.startsWith("--") ? prop : prop.toLowerCase().replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())] = value;
  }
  return out;
}

export function toReactProps(attrs: Record<string, string | true>) {
  const props: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(attrs)) {
    const lower = name.toLowerCase();
    // Inline handlers (onload="...") are strings in HTML; React only accepts functions, so it would drop them
    if (/^on[a-z]/.test(lower)) {
      console.warn(`[custom code] "${name}" attribute can't be server-rendered by React and was skipped`);
      continue;
    }
    const key = lower.startsWith("data-") || lower.startsWith("aria-") ? lower : (REACT_NAMES[lower] ?? lower);
    if (key === "style" && typeof value === "string") props.style = styleToObject(value);
    else if (BOOLEANS.has(key)) props[key] = true;
    else props[key] = value === true ? "" : value;
  }
  return props;
}
