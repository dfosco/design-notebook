import { decodeCanvasMdx, editCanvasMdx, projectPublicCanvas } from "../../src/canvas-format/mdx.js";

export default {
  async mdx({ source }) { return decodeCanvasMdx(source); },
  async extensions({ source, path, value }) { return editCanvasMdx(source, path, value); },
  async projection({ source }) { return projectPublicCanvas(decodeCanvasMdx(source)); },
};
