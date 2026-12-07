import { useState } from "react";
import { useEditor } from "./hooks/useEditor";
import { DrawingCanvas } from "./components/editor/DrawingCanvas";
import { Toolbar } from "./components/editor/Toolbar";
import { LayerPanel } from "./components/editor/LayerPanel";
import type { Tool } from "./types/editor";

function App() {
    const width = 800;
    const height = 600;

    const {
        editorRef,
        isLoading,
        error,
        snapshot,
        renderVersion,
        refreshSnapshot,
        requestRedraw,
        synchronize
    } = useEditor(width, height);

    const [selectedTool, setSelectedTool] = useState<Tool>("brush");

    function handleUndo() {
        const editor = editorRef.current;
        if (!editor) return;

        editor.undo();
        requestRedraw();
    }

    function handleRedo() {
        const editor = editorRef.current;
        if (!editor) return;

        editor.redo();
        requestRedraw();
    }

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

    function handleMoveLayerUp() {
        const editor = editorRef.current;
        if (!editor) return;

        editor.moveLayerUp();
        synchronize();
    }

    function handleMoveLayerDown() {
        const editor = editorRef.current;
        if (!editor) return;

        editor.moveLayerDown();
        synchronize();
    }

    if (isLoading) {
        return <p>Loading drawing engine...</p>;
    }

    if (error) {
        return <p>Engine initialization failed: {error.message}</p>;
    }

    if (!snapshot) {
        return <p>Editor unavailable.</p>;
    }

    return (
        <main className="min-h-screen bg-zinc-900 text-white p-4">
            <h1 className="text-2xl font-bold mb-4">
                MAnimate
            </h1>

            <Toolbar
                selectedTool={selectedTool}
                onToolChange={setSelectedTool}
                onUndo={handleUndo}
                onRedo={handleRedo}
            />

            <div className="flex items-start gap-4">
                <DrawingCanvas
                    editorRef={editorRef}
                    width={width}
                    height={height}
                    selectedTool={selectedTool}
                    renderVersion={renderVersion}
                />

                <LayerPanel
                    layers={snapshot.layers}
                    activeLayerIndex={snapshot.activeLayerIndex}
                    onAddLayer={handleAddLayer}
                    onRemoveLayer={handleRemoveLayer}
                    onSelectLayer={handleSelectLayer}
                    onRenameLayer={handleRenameLayer}
                    onToggleVisibility={handleToggleVisibility}
                    onOpacityChange={handleOpacityChange}
                    onMoveLayerUp={handleMoveLayerUp}
                    onMoveLayerDown={handleMoveLayerDown}
                />
            </div>
        </main>
    );
}

export default App;