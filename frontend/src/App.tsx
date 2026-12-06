import { useState } from "react";
import { useEditor } from "./hooks/useEditor";

function App() {
    const { editorRef, isLoading, error } = useEditor(800, 600);

    const [frameCount, setFrameCount] = useState<number | null>(null);
    const [dimensions, setDimensions] = useState("");

    function inspectEngine() {
        const editor = editorRef.current;
        if (!editor) return;

        setDimensions(`${editor.getWidth()} × ${editor.getHeight()}`);
        setFrameCount(editor.getFrameCount());
    }

    function addFrame() {
        const editor = editorRef.current;
        if (!editor) return;

        editor.addFrame();
        setFrameCount(editor.getFrameCount());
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
            <p>Drawing engine initialized successfully.</p>

            <button onClick={inspectEngine}>Inspect engine</button>

            <p>Dimensions: {dimensions || "Not inspected"}</p>
            <p>Frame count: {frameCount ?? "Not inspected"}</p>

            <button onClick={addFrame}>Add Frame</button>
        </main>
    );
}

export default App;