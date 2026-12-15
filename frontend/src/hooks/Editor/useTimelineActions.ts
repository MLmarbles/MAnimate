import type { RefObject } from "react";
import type { Editor } from "../../engine/wasm/drawing_engine_web.js";
import { stopPlayback } from "./usePlayback.js";

export function useTimelineActions (
    editorRef: RefObject<Editor | null>,
    synchronize: () => void,
    updateThumbnail: () => void,
    removeThumbnail: () => void
) {

    function handleAddFrame() {
        const editor = editorRef.current;
        if (!editor) return;

        stopPlayback(editor);

        editor.addFrame();
        synchronize();
        updateThumbnail();
    }

    function handleDuplicateFrame() {
        const editor = editorRef.current;
        if (!editor) return;

        stopPlayback(editor);

        editor.duplicateFrame();
        synchronize();
        updateThumbnail();
    }

    function handleRemoveFrame() {
        const editor = editorRef.current;
        if (!editor || editor.getFrameCount() <= 1) return;

        stopPlayback(editor);
        removeThumbnail();
        editor.removeCurrentFrame();
        synchronize();
    }

    function handleSelectFrame(index: number) {
        const editor = editorRef.current;
        if (!editor) return;

        stopPlayback(editor);

        editor.goToFrame(index);
        synchronize();
    }

    function handleNextFrame() {
        const editor = editorRef.current;
        if (!editor) return;

        stopPlayback(editor);

        editor.nextFrame();
        synchronize();
    }

    function handlePreviousFrame() {
        const editor = editorRef.current;
        if (!editor) return;

        stopPlayback(editor);

        editor.previousFrame();
        synchronize();
    }

    function handleMoveFrameLeft() {
        const editor = editorRef.current;
        if (!editor) return;

        stopPlayback(editor);

        editor.moveFrameLeft();
        synchronize();
    }

    function handleMoveFrameRight() {
        const editor = editorRef.current;
        if (!editor) return;

        stopPlayback(editor);

        editor.moveFrameRight();
        synchronize();
    }

    function handleToggleOnionMode() {
        const editor = editorRef.current;
        if (!editor) return;

        editor.toggleOnionMode();
        synchronize();
    }

    return {
        handleAddFrame,
        handleDuplicateFrame,
        handleRemoveFrame,
        handleSelectFrame,
        handleNextFrame,
        handlePreviousFrame,
        handleMoveFrameLeft,
        handleMoveFrameRight,
        handleToggleOnionMode
    };
}
