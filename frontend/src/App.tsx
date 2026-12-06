import { useState } from "react";
import { useEditor } from "./hooks/useEditor";
import { DrawingCanvas } from "./components/editor/DrawingCanvas";
import { Toolbar } from "./components/editor/Toolbar";
import type { Tool } from "./types/editor";

function App() {
    const width = 800;
    const height = 600;

    const { editorRef, isLoading, error } = useEditor(width, height);

    const [selectedTool, setSelectedTool] = useState<Tool>("brush");
    const [renderVersion, setRenderVersion] = useState(0);

    function requestRedraw() {
        setRenderVersion(previous => previous + 1);
    }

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

    if (isLoading) {
        return <p>Loading drawing engine...</p>;
    }

    if (error) {
        return <p>Engine initialization failed: {error.message}</p>;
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
        </main>
    );
}

export default App;