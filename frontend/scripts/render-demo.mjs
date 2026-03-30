import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function render() {
  console.log("Bundling Remotion project...");
  const bundleLocation = await bundle({
    entryPoint: path.resolve(__dirname, "../src/remotion/index.ts"),
    webpackOverride: (config) => config,
  });

  console.log("Selecting composition...");
  const composition = await selectComposition({
    serveUrl: bundleLocation,
    id: "WeeklyPlanDemo",
  });

  const outputLocation = path.resolve(__dirname, "../public/demo.mp4");

  console.log(`Rendering ${composition.durationInFrames} frames at ${composition.fps}fps...`);
  await renderMedia({
    composition,
    serveUrl: bundleLocation,
    codec: "h264",
    outputLocation,
    chromiumOptions: {
      enableMultiProcessOnLinux: true,
    },
  });

  console.log(`Video rendered to ${outputLocation}`);
}

render().catch((err) => {
  console.error("Render failed:", err);
  process.exit(1);
});
