import test from "node:test";
import assert from "node:assert/strict";
import { decodeCanvasMdx, editCanvasMdx, projectPublicCanvas } from "../../src/canvas-format/mdx.js";
import { replayCanvas } from "../../src/canvas-format/index.js";

const source = '\uFEFF```json canvas\r\n{"version":1,"canvasId":"c","scope":"authoring","state":{"title":"a", "ext":[1e+1,"{expression}"],"widgets":[{"id":"a","type":"text","props":{"secret":"PRIVATE"}},{"id":"b","type":"agent"}],"connectors":[{"id":"e","start":{"widgetId":"a"},"end":{"widgetId":"b"}}]}}\r\n```\r\n';

test("replace only the selected source range", () => {
  const path = ["state", "title"];
  assert.equal(editCanvasMdx(source, path, "b"), source.replace('"title":"a"', '"title":"b"'));
  assert.equal(editCanvasMdx(source, ["state", "ext", 0], 10), source);
  assert.throws(() => editCanvasMdx(source, ["state"], {}), { code: "unsupported-edit" });
  assert.throws(() => editCanvasMdx(source, ["canvasId"], "new"), { code: "unsupported-edit" });
});

test("reject ambiguous, unsafe, invalid and executable input", () => {
  for (const bad of ["<Unknown />", source.replace('"ext"', '"title"'), source.replace('"ext"', '"__proto__"'),
    source.replace('1e+1', '1e999'), source.replace('"widgetId":"b"', '"widgetId":"missing"'),
    source.replace('"version":1', '"version":2')]) assert.throws(() => decodeCanvasMdx(bad));
});

test("remove host widgets, dangling connectors and unreviewed fields", () => {
  const d = decodeCanvasMdx(source);
  const projection = projectPublicCanvas(d);
  assert.deepEqual(projection.state, { widgets: [{ id: "a", type: "text" }], connectors: [] });
  assert.deepEqual(projectPublicCanvas(projection), projection);
  assert.equal(d.state.widgets.length, 2);
});

test("legacy logs retain optional unknown events and support append in place", () => {
  for (const formatVersion of [1, 2]) {
    const original = JSON.stringify({ event: "canvas_created", canvasId: "c", formatVersion }) + '\n{"event":"future","ext":true}\n';
    const appended = original + '{"event":"widget_added","widget":{"id":"a","type":"text"}}\n';
    assert.equal(replayCanvas(original).state.widgets.length, 0);
    const reopened = replayCanvas(appended);
    assert.equal(reopened.state.widgets[0].id, "a");
    assert.equal(reopened.records[1].raw, '{"event":"future","ext":true}');
  }
});
