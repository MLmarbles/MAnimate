import type { RefObject } from "react";
import type { Editor } from "../engine/wasm/drawing_engine_web.js";

export function useTimelineActions (
    editorRef: RefObject<Editor | null>,
    synchronize: () => void
) {

    function handleAddFrame() {
        const editor = editorRef.current;
        if (!editor) return;

        editor.addFrame();
        synchronize();
    }

        function handleDuplicateFrame() {
        const editor = editorRef.current;
        if (!editor) return;

        editor.duplicateFrame();
        synchronize();
    }

    function handleRemoveFrame() {
        const editor = editorRef.current;
        if (!editor || editor.getFrameCount() <= 1) return;

        editor.removeCurrentFrame();
        synchronize();
    }

    function handleSelectFrame(index: number) {
        const editor = editorRef.current;
        if (!editor) return;

        editor.goToFrame(index);
        synchronize();
    }

    function handleNextFrame() {
        const editor = editorRef.current;
        if (!editor) return;

        editor.nextFrame();
        synchronize();
    }

    function handlePreviousFrame() {
        const editor = editorRef.current;
        if (!editor) return;

        editor.previousFrame();
        synchronize();
    }

    function handleMoveFrameLeft() {
        const editor = editorRef.current;
        if (!editor) return;

        editor.moveFrameLeft();
        synchronize();
    }

    function handleMoveFrameRight() {
        const editor = editorRef.current;
        if (!editor) return;

        editor.moveFrameRight();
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
        handleMoveFrameRight
    };
}
