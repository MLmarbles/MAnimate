import type { Editor } from "./wasm/drawing_engine_web.js";

export function generateFrameThumbnail(
    editor: Editor,
    frameIndex: number,
    thumbnailWidth: number,
    thumbnailHeight: number
): string {
    
    const pixels = editor.exportFrameRGBA(frameIndex);

    const canvas = document.createElement("canvas");
    canvas.width = editor.getWidth();
    canvas.height = editor.getHeight();
    const context = canvas.getContext("2d");

    if (!context) {
        throw new Error("source canvas failed to create");
    }
    
    const imageData = new ImageData(
        new Uint8ClampedArray(pixels),
        editor.getWidth(),
        editor.getHeight()
    )

    context.putImageData(imageData, 0, 0)

    const thumbnailCanvas = document.createElement("canvas");
    thumbnailCanvas.width = thumbnailWidth;
    thumbnailCanvas.height = thumbnailHeight;
    const thumbnailContext = thumbnailCanvas.getContext("2d");

    if (!thumbnailContext) {
        throw new Error("scale canvas failed to create");
    }

    thumbnailContext.drawImage(
        canvas,
        0,
        0,
        thumbnailWidth,
        thumbnailHeight
    );

    return thumbnailCanvas.toDataURL("image/png");
}