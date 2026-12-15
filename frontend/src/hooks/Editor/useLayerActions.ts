import type { RefObject } from "react";
import type { Editor } from "../../engine/wasm/drawing_engine_web.js";
import { stopPlayback } from "./usePlayback.js";

export function useLayerActions(
    editorRef: RefObject<Editor | null>,
    refreshSnapshot: () => void,
    synchronize: () => void,
    updateCurrentThumbnail: () => void
) {

    function handleAddLayer() {
        const editor = editorRef.current;
        if (!editor) return;

        stopPlayback(editor);

        editor.addLayer();
        synchronize();
        updateCurrentThumbnail();
    }

    function handleRemoveLayer() {
        const editor = editorRef.current;
        if (!editor || editor.getLayerCount() <= 1) return;

        stopPlayback(editor);

        editor.removeCurrentLayer();
        synchronize();
        updateCurrentThumbnail();
    }

    function handleSelectLayer(index: number) {
        const editor = editorRef.current;
        if (!editor) return;

        stopPlayback(editor);

        editor.selectLayer(index);
        refreshSnapshot();
    }

    function handleRenameLayer(index: number, name: string) {
        const editor = editorRef.current;
        if (!editor) return;

        editor.setLayerName(index, name);
        refreshSnapshot();
    }

    function handleToggleVisibility(index: number) {
        const editor = editorRef.current;
        if (!editor) return;

        stopPlayback(editor);

        const previousIndex = editor.getActiveLayerIndex();

        editor.selectLayer(index);

        try {
            editor.toggleLayerVisibility();
        } finally {
            editor.selectLayer(previousIndex);
        }

        synchronize();
        updateCurrentThumbnail();
    }

    function handleOpacityChange(opacity: number) {
        const editor = editorRef.current;
        if (!editor) return;

        stopPlayback(editor);

        const currentOpacity = editor.getLayerOpacity(
            editor.getCurrentFrameIndex(),
            editor.getActiveLayerIndex()
        );

        editor.changeLayerOpacity(opacity - currentOpacity);
        synchronize();
        updateCurrentThumbnail();
    }

    function handleMoveLayerDown() {
        const editor = editorRef.current;
        if (!editor) return;

        stopPlayback(editor);

        editor.moveLayerDown();
        synchronize();
        updateCurrentThumbnail();
    }

    function handleMoveLayerUp() {
        const editor = editorRef.current;
        if (!editor) return;

        stopPlayback(editor);

        editor.moveLayerUp();
        synchronize();
        updateCurrentThumbnail();
    }

    return {
        handleAddLayer,
        handleRemoveLayer,
        handleSelectLayer,
        handleRenameLayer,
        handleToggleVisibility,
        handleOpacityChange,
        handleMoveLayerDown,
        handleMoveLayerUp
    };
}
