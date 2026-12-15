import type { RefObject } from "react";
import type { Editor } from "../../engine/wasm/drawing_engine_web.js";
import { useEffect } from "react";

export function usePlayback (
    editorRef: RefObject<Editor | null>,
    isPlaying: boolean,
    fps: number,
    synchronize: () => void
) {

    useEffect(() => {
    if (!isPlaying) return;

    let animationFrameId: number;
    let previousTimestamp: number | null = null;
    let accumulator = 0;

    const frameDuration = 1000 / fps;

    function tick(timestamp: number) {
        const editor = editorRef.current;

        if (!editor || !editor.isPlaying()) return;

        if (previousTimestamp === null) {
            previousTimestamp = timestamp;
        }

        const deltaTime = timestamp - previousTimestamp;
        previousTimestamp = timestamp;

        accumulator += Math.min(deltaTime, 250);

        let frameAdvanced = false;

        while (accumulator >= frameDuration) {
            editor.advancePlaybackFrame();

            accumulator -= frameDuration;
            frameAdvanced = true;
        }

        if (frameAdvanced) {
            synchronize();
        }

        animationFrameId = requestAnimationFrame(tick);
    }

    animationFrameId = requestAnimationFrame(tick);

    return () => {
        cancelAnimationFrame(animationFrameId);
    };

    }, [editorRef, isPlaying, fps, synchronize]);

    function handleTogglePlayback() {
        const editor = editorRef.current;
        if (!editor) return;

        editor.togglePlayback();
        synchronize();
    }

    function handleFPSChange(fps: number) {
        const editor = editorRef.current;
        if (!editor) return;

        editor.setFPS(fps);
        synchronize();
    }

    return {
        handleTogglePlayback,
        handleFPSChange
    };
}

export function stopPlayback(editor: Editor): void {
    if (editor.isPlaying()) {
        editor.togglePlayback();
    }
}