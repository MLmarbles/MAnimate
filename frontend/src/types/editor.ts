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
    frames: FrameInfo[];
    activeLayerIndex: number;
    currentFrameIndex: number;
    frameCount: number;
    isPlaying: boolean;
    fps: number;
    isOnionMode: boolean;
}

export interface FrameInfo {
    id: string;
    index: number;
}