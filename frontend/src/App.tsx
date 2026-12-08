import { useState } from "react";
import { useEditor } from "./hooks/useEditor";
import { DrawingCanvas } from "./components/editor/DrawingCanvas";
import { Toolbar } from "./components/editor/Toolbar";
import { LayerPanel } from "./components/editor/LayerPanel";
import type { Tool } from "./types/editor";
import { Timeline } from "./components/editor/Timeline";
import { useLayerActions } from "./hooks/useLayerActions"
import { useTimelineActions } from "./hooks/useTimelineActions";
import { stopPlayback, usePlayback } from "./hooks/usePlayback";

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

        stopPlayback(editor);

        editor.undo();
        requestRedraw();
    }

    function handleRedo() {
        const editor = editorRef.current;
        if (!editor) return;

        stopPlayback(editor);

        editor.redo();
        requestRedraw();
    }

    const layerActions = useLayerActions(editorRef, refreshSnapshot, synchronize);
    const timelineActions = useTimelineActions(editorRef, synchronize);
    const playback = usePlayback(
        editorRef,
        snapshot?.isPlaying ?? false,
        snapshot?.fps ?? 12,
        synchronize
    );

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
                    onAddLayer={layerActions.handleAddLayer}
                    onRemoveLayer={layerActions.handleRemoveLayer}
                    onSelectLayer={layerActions.handleSelectLayer}
                    onRenameLayer={layerActions.handleRenameLayer}
                    onToggleVisibility={layerActions.handleToggleVisibility}
                    onOpacityChange={layerActions.handleOpacityChange}
                    onMoveLayerUp={layerActions.handleMoveLayerUp}
                    onMoveLayerDown={layerActions.handleMoveLayerDown}
                />

            </div>
                <Timeline
                    frames={snapshot.frames}
                    currentFrameIndex={snapshot.currentFrameIndex}
                    onAddFrame={timelineActions.handleAddFrame}
                    onDuplicateFrame={timelineActions.handleDuplicateFrame}
                    onRemoveFrame={timelineActions.handleRemoveFrame}
                    onSelectFrame={timelineActions.handleSelectFrame}
                    onNextFrame={timelineActions.handleNextFrame}
                    onPreviousFrame={timelineActions.handlePreviousFrame}
                    onMoveFrameLeft={timelineActions.handleMoveFrameLeft}
                    onMoveFrameRight={timelineActions.handleMoveFrameRight}
                    isPlaying={snapshot.isPlaying}
                    fps={snapshot.fps}
                    onTogglePlayback={playback.handleTogglePlayback}
                    onFPSChange={playback.handleFPSChange}
                    onToggleOnionMode={timelineActions.handleToggleOnionMode}
                />
        </main>
    );
}

export default App;