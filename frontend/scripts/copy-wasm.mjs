import { mkdir, copyFile } from "node:fs/promises";

const source = new URL(
    "../../drawing-engine/build-wasm/",
    import.meta.url
);

const destination = new URL(
    "../src/engine/wasm/",
    import.meta.url
);

await mkdir(destination, { recursive: true });

for (const file of [
    "drawing_engine_web.js",
    "drawing_engine_web.wasm",
    "drawing_engine_web.d.ts"
]) {
    await copyFile(
        new URL(file, source),
        new URL(file, destination)
    );
}

console.log("WebAssembly artifacts copied successfully.");