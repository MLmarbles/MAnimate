import type { RefObject } from "react";
import type { Editor } from "../engine/wasm/drawing_engine_web.js";

export function useLayerActions(
    editorRef: RefObject<Editor | null>,
    refreshSnapshot: () => void,
    synchronize: () => void
) {

    function handleAddLayer() {
        const editor = editorRef.current;
        if (!editor) return;

        editor.addLayer();
        synchronize();
    }

    function handleRemoveLayer() {
        const editor = editorRef.current;
        if (!editor || editor.getLayerCount() <= 1) return;

        editor.removeCurrentLayer();
        synchronize();
    }

    function handleSelectLayer(index: number) {
        const editor = editorRef.current;
        if (!editor) return;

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

        const previousIndex = editor.getActiveLayerIndex();

        editor.selectLayer(index);

        try {
            editor.toggleLayerVisibility();
        } finally {
            editor.selectLayer(previousIndex);
        }

        synchronize();
    }

    function handleOpacityChange(opacity: number) {
        const editor = editorRef.current;
        if (!editor) return;

        const currentOpacity = editor.getLayerOpacity(
            editor.getCurrentFrameIndex(),
            editor.getActiveLayerIndex()
        );

        editor.changeLayerOpacity(opacity - currentOpacity);
        synchronize();
    }

    function handleMoveLayerDown() {
        const editor = editorRef.current;
        if (!editor) return;

        editor.moveLayerDown();
        synchronize();
    }

    function handleMoveLayerUp() {
        const editor = editorRef.current;
        if (!editor) return;

        editor.moveLayerUp();
        synchronize();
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
