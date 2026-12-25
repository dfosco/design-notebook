/** Unknown fields are retained by the reader and source-range editor. */
export interface CanvasMdxWidget extends Record<string, unknown> {
  id: string;
  type: string;
  props?: Record<string, unknown> | null;
  position?: { x: number; y: number } & Record<string, unknown>;
  width?: number;
  height?: number;
}

export interface CanvasMdxConnector extends Record<string, unknown> {
  id: string;
  start: { widgetId: string } & Record<string, unknown>;
  end: { widgetId: string } & Record<string, unknown>;
}

export interface CanvasMdxState extends Record<string, unknown> {
  canvasId?: string;
  title?: string;
  width?: number;
  height?: number;
  scroll?: { axis: "both" | "horizontal" | "vertical" | "none" } & Record<string, unknown>;
  sources?: unknown[] | null;
  widgets?: CanvasMdxWidget[];
  connectors?: CanvasMdxConnector[];
}

export interface CanvasMdx {
  version: 1;
  canvasId: string;
  scope: "authoring" | "public";
  state: CanvasMdxState;
}

export interface PublicCanvasMdx extends CanvasMdx {
  scope: "public";
  state: {
    widgets: Array<Pick<CanvasMdxWidget, "id" | "type" | "width" | "height"> & {
      position?: { x: number; y: number };
    }>;
    connectors: Array<{ id: string; start: { widgetId: string }; end: { widgetId: string } }>;
  };
}

/** Validates a single fenced Canvas MDX v1 document without executing MDX. */
export function decodeCanvasMdx(source: string): CanvasMdx;

/** Replace one existing state scalar with a value of the same type. */
export function editCanvasMdx(
  source: string,
  path: readonly (string | number)[],
  value: string | number | boolean,
): string;

/** Return only public IDs, reviewed widget geometry and surviving edges. */
export function projectPublicCanvas(document: CanvasMdx): PublicCanvasMdx;
