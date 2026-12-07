export type Tool = "brush" | "eraser";

export interface LayerInfo {
    id: string;
    index: number;
    name: string;
    opacity: number;
    visible: boolean;
}

export interface EditorSnapshot {
    layers: LayerInfo[];
    activeLayerIndex: number;
    currentFrameIndex: number;
    frameCount: number;
}