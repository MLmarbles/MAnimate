import { useRef, useState } from "react";
import { useEditor } from "../hooks/Editor/useEditor";
import { DrawingCanvas } from "../components/editor/DrawingCanvas";
import { Toolbar } from "../components/editor/Toolbar";
import { LayerPanel } from "../components/editor/LayerPanel";
import type { Tool } from "../types/editor";
import { Timeline } from "../components/editor/Timeline";
import { useLayerActions } from "../hooks/Editor/useLayerActions"
import { useTimelineActions } from "../hooks/Editor/useTimelineActions";
import { stopPlayback, usePlayback } from "../hooks/Editor/usePlayback";
import { useFrameThumbnails } from "../hooks/Editor/useFrameThumbnails";
import { useEffect } from "react";
import { useKeyboardShortcuts } from "../hooks/Editor/useKeyboardShortcuts";
import { useViewport } from "../hooks/Editor/useViewport";

function EditorPage() {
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

    const {
        thumbnails,
        initializeThumbnails,
        updateThumbnail,
        removeThumbnail
    } = useFrameThumbnails(editorRef);

    useEffect(() => {
        if (!isLoading && !error) {
            initializeThumbnails();
        }
    }, [isLoading, error, initializeThumbnails]);

    const [selectedTool, setSelectedTool] = useState<Tool>("brush");

    function handleUndo() {
        const editor = editorRef.current;
        if (!editor) return;

        stopPlayback(editor);

        editor.undo();
        requestRedraw();
        updateCurrentThumbnail();
    }

    function handleRedo() {
        const editor = editorRef.current;
        if (!editor) return;

        stopPlayback(editor);

        editor.redo();
        requestRedraw();
        updateCurrentThumbnail();
    }

    function updateCurrentThumbnail() {
        const editor = editorRef.current;
        if (!editor) return;

        updateThumbnail(editor.getCurrentFrameIndex());
    }

    function removeCurrentThumbnail() {
        const editor = editorRef.current;
        if (!editor) return;

        const frameId = editor.getFrameId(
            editor.getCurrentFrameIndex()
        );

        removeThumbnail(frameId);
    }

    const layerActions = useLayerActions(editorRef, refreshSnapshot, synchronize, updateCurrentThumbnail);
    const timelineActions = useTimelineActions(editorRef, synchronize, updateCurrentThumbnail, removeCurrentThumbnail);
    const playback = usePlayback(
        editorRef,
        snapshot?.isPlaying ?? false,
        snapshot?.fps ?? 12,
        synchronize
    );

    useKeyboardShortcuts({
        onUndo: handleUndo,
        onRedo: handleRedo
    });

    const viewportRef = useRef<HTMLDivElement>(null);
    const { zoom, zoomIn, zoomOut, resetZoom } = useViewport(
        viewportRef,
        !isLoading && !error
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

            <div className="flex items-center gap-2">
                <button onClick={zoomOut}>−</button>

                <button onClick={resetZoom}>
                    {Math.round(zoom * 100)}%
                </button>

                <button onClick={zoomIn}>+</button>
            </div>

            <Toolbar
                selectedTool={selectedTool}
                onToolChange={setSelectedTool}
                onUndo={handleUndo}
                onRedo={handleRedo}
            />

            <div ref={viewportRef} className="h-[60vh] min-w-0 overflow-auto flex items-start gap-4">
                <DrawingCanvas
                    editorRef={editorRef}
                    width={width}
                    height={height}
                    selectedTool={selectedTool}
                    renderVersion={renderVersion}
                    onStrokeComplete={updateCurrentThumbnail}
                    zoom={zoom}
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
                    thumbnails={thumbnails}
                />
        </main>
    );
}

export default EditorPage;
