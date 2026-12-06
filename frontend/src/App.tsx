import { useEditor } from "./hooks/useEditor";
import { DrawingCanvas } from "./components/editor/DrawingCanvas";

function App() {
    const width = 800;
    const height = 600;

    const { editorRef, isLoading, error } = useEditor(width, height);

    if (isLoading) {
        return <p>Loading drawing engine...</p>;
    }

    if (error) {
        return <p>Engine initialization failed: {error.message}</p>;
    }

    return (
        <main>
            <h1>MAnimate</h1>

            <DrawingCanvas
                editorRef={editorRef}
                width={width}
                height={height}
            />
        </main>
    );
}

export default App;