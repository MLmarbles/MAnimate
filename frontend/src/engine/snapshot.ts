import type { Editor } from "./wasm/drawing_engine_web.js";
import type { EditorSnapshot, FrameInfo, LayerInfo } from "../types/editor";

export function getEditorSnapshot(
    editor: Editor
): EditorSnapshot {
    const currentFrameIndex = editor.getCurrentFrameIndex();
    const layerCount = editor.getLayerCount();
    const frameCount = editor.getFrameCount();

    const frames: FrameInfo[] = [];
    const layers: LayerInfo[] = [];

    for (let i = 0; i < layerCount; i++) {
        layers.push({
            id: editor.getLayerId(currentFrameIndex, i),
            index: i,
            name: editor.getLayerName(i),
            opacity: editor.getLayerOpacity(currentFrameIndex, i),
            visible: editor.isLayerVisible(currentFrameIndex, i)
        });
    }

    for (let i = 0; i < frameCount; i++) {
        frames.push({
            id: editor.getFrameId(i),
            index: i
        })
    }

    return {
        layers,
        frames,
        activeLayerIndex: editor.getActiveLayerIndex(),
        currentFrameIndex,
        frameCount: editor.getFrameCount(),
        isPlaying: editor.isPlaying(),
        fps: editor.getFPS(),
        isOnionMode: editor.isOnionMode()
    };
}