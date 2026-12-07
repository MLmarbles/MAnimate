import type { Editor } from "./wasm/drawing_engine_web.js";
import type { EditorSnapshot, LayerInfo } from "../types/editor";

export function getEditorSnapshot(
    editor: Editor
): EditorSnapshot {
    const currentFrameIndex = editor.getCurrentFrameIndex();
    const layerCount = editor.getLayerCount();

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

    return {
        layers,
        activeLayerIndex: editor.getActiveLayerIndex(),
        currentFrameIndex,
        frameCount: editor.getFrameCount()
    };
}