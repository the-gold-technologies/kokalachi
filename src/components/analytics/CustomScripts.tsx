import { parseCustomCode, toReactProps, type CustomTag } from "@/lib/customCode";

// "Custom Header / Footer Scripts" from CMS → SEO → Global, server-rendered into the page HTML
// so meta/link/noscript tags are seen by crawlers and scripts run on first load.

const HEAD_SAFE = new Set(["script", "noscript", "style", "meta", "link", "base"]);

function renderTag(item: CustomTag, key: number) {
  if (item.kind === "raw") {
    // display: contents keeps the wrapper out of the layout; the HTML itself shows as written
    return <div key={key} style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: item.html }} />;
  }
  const props = toReactProps(item.attrs);
  switch (item.tag) {
    // Inner content goes out unchanged (it may contain <, > and quotes)
    case "script":
      return <script key={key} {...props} dangerouslySetInnerHTML={{ __html: item.content }} />;
    case "style":
      return <style key={key} {...props} dangerouslySetInnerHTML={{ __html: item.content }} />;
    case "noscript":
      return <noscript key={key} {...props} dangerouslySetInnerHTML={{ __html: item.content }} />;
    case "meta":
      return <meta key={key} {...props} />;
    case "link":
      return <link key={key} {...props} />;
    case "base":
      return <base key={key} {...props} />;
  }
}

// Inside <head>: only tags that are valid there
export function CustomHeadCode({ html }: { html: string | null }) {
  const tags = parseCustomCode(html).filter((t) => t.kind === "element" && HEAD_SAFE.has(t.tag));
  return <>{tags.map(renderTag)}</>;
}

// At the end of <body>: everything, in the order it was pasted
export function CustomBodyCode({ html }: { html: string | null }) {
  return <>{parseCustomCode(html).map(renderTag)}</>;
}
