import Ajv from "ajv/dist/2020.js";
import { findNodeAtLocation, parseTree } from "jsonc-parser";
import schema from "../../schemas/canvas/mdx-v1.schema.json" with { type: "json" };

const validate = new Ajv().compile(schema);
const fence = /^(?:\uFEFF)?```json canvas\r?\n([\s\S]*?)\r?\n```[ \t]*(?:\r?\n)?$/;
function reject(code) {
  throw Object.assign(new Error(code), { code });
}

function inspect(node, depth = 0) {
  if (depth > 100) reject("too-deep");
  if (node.type === "number" && !Number.isFinite(node.value)) reject("invalid-number");
  if (node.type === "array") {
    for (const child of node.children) inspect(child, depth + 1);
  }
  if (node.type !== "object") return;
  const keys = new Set();
  for (const property of node.children) {
    const [{ value: key }, child] = property.children;
    if (keys.has(key) || ["constructor", "prototype", "__proto__"].includes(key)) reject("unsafe-key");
    keys.add(key);
    if (/(src|url|href|snapshot)$/i.test(key) && child.type === "string" &&
        /^(javascript:|vbscript:|data:(?!image\/(png|jpeg|gif|webp|avif);))/i.test(child.value.replace(/[\x00-\x20]/g, ""))) {
      reject("unsafe-url");
    }
    inspect(child, depth + 1);
  }
}

function parse(source) {
  const match = typeof source === "string" && fence.exec(source);
  if (!match) reject("invalid-fence");
  let document, tree;
  try {
    document = JSON.parse(match[1]);
    tree = parseTree(match[1]);
  } catch {
    reject("invalid-json");
  }
  inspect(tree);
  if (!validate(document)) reject("invalid-document");
  const { state, canvasId } = document;
  if (state.canvasId !== undefined && state.canvasId !== canvasId) reject("identity-mismatch");
  const widgets = state.widgets ?? [];
  const connectors = state.connectors ?? [];
  const ids = new Set(widgets.map(w => w.id));
  if (ids.size !== widgets.length || new Set(connectors.map(c => c.id)).size !== connectors.length) reject("duplicate-id");
  for (const { start, end } of connectors) {
    if (!ids.has(start.widgetId) || !ids.has(end.widgetId)) reject("missing-widget");
  }
  return { document, tree };
}

export function decodeCanvasMdx(source) {
  return parse(source).document;
}

// Replace one existing scalar. Never reconstruct a subtree from a lossy JS value.
export function editCanvasMdx(source, path, value) {
  const { tree } = parse(source);
  if (!Array.isArray(path) || path[0] !== "state" || path[1] === "canvasId" ||
      !path.every(p => typeof p === "string" || (Number.isSafeInteger(p) && p >= 0))) reject("unsupported-edit");
  const node = findNodeAtLocation(tree, path);
  if (!node || !["string", "number", "boolean"].includes(node.type) ||
      node.type !== typeof value || (node.type === "number" && !Number.isFinite(value))) reject("unsupported-edit");
  if (Object.is(node.value, value)) return source;
  const offset = source.indexOf("\n") + 1 + node.offset;
  const result = source.slice(0, offset) + JSON.stringify(value) + source.slice(offset + node.length);
  decodeCanvasMdx(result);
  return result;
}

// Conservative portable preview. Unreviewed props, sources and extensions stay private.
export function projectPublicCanvas(document) {
  const { canvasId, state } = decodeCanvasMdx("```json canvas\n" + JSON.stringify(document) + "\n```");
  const widgets = (state.widgets ?? []).filter(w =>
    ["text", "note", "image", "shape", "frame"].includes(w.type) && !w.localOnly && !w.props?.localOnly
  ).map(({ id, type, position, width, height }) => ({
    id, type,
    ...(position && { position: { x: position.x, y: position.y } }),
    ...(width !== undefined && { width }),
    ...(height !== undefined && { height }),
  }));
  const ids = new Set(widgets.map(w => w.id));
  const connectors = (state.connectors ?? []).filter(c =>
    !c.localOnly && ids.has(c.start.widgetId) && ids.has(c.end.widgetId)
  ).map(({ id, start, end }) => ({ id, start: { widgetId: start.widgetId }, end: { widgetId: end.widgetId } }));
  return { version: 1, canvasId, scope: "public", state: { widgets, connectors } };
}
