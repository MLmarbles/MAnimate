import { useState } from "react";
import { useEditor } from "./hooks/useEditor";
import { DrawingCanvas } from "./components/editor/DrawingCanvas";
import { Toolbar } from "./components/editor/Toolbar";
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
        <main>
            <h1>MAnimate</h1>

            <Toolbar
                selectedTool={selectedTool}
                onToolChange={setSelectedTool}
                onUndo={handleUndo}
                onRedo={handleRedo}
            />

            <DrawingCanvas
                editorRef={editorRef}
                width={width}
                height={height}
                selectedTool={selectedTool}
                renderVersion={renderVersion}
            />

            <button onClick={handleAddLayer}>
                Add Layer
            </button>

            <p>Layer count: {snapshot.layers.length}</p>
            <p>Active layer: {snapshot.activeLayerIndex}</p>

            {snapshot.layers.map(layer => (
                <p key={layer.id}>
                    {layer.index}: {layer.name}
                </p>
            ))}
        </main>
    );
}

export default App;