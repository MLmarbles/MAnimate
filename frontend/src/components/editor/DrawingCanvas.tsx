import { useEffect, useRef, useCallback } from "react";
import type { RefObject, PointerEvent } from "react";
import type { Editor } from "../../engine/wasm/drawing_engine_web.js";
import type { Tool } from "../../types/editor";
import { stopPlayback } from "../../hooks/Editor/usePlayback.js";

interface DrawingCanvasProps {
    editorRef: RefObject<Editor | null>;
    width: number;
    height: number;
    selectedTool: Tool;
    renderVersion: number;
    onStrokeComplete: () => void;
    zoom: number;
}

export function DrawingCanvas({
    editorRef,
    width,
    height,
    selectedTool,
    renderVersion,
    onStrokeComplete,
    zoom
}: DrawingCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const activePointer = useRef<number | null>(null);

    const renderCanvas = useCallback(() => {
        const canvas = canvasRef.current;
        const editor = editorRef.current;

        if (!canvas || !editor) return;

        const context = canvas.getContext("2d");

        if (!context) return;

        const pixels = editor.exportRenderRGBA();

        const imageData = new ImageData(
            new Uint8ClampedArray(pixels),
            width,
            height
        );

        context.putImageData(imageData, 0, 0);
    }, [editorRef, width, height]);

    useEffect(() => {
        renderCanvas();
    }, [renderCanvas, renderVersion]);

    function getCoordinates(
        event: PointerEvent<HTMLCanvasElement>
    ) {
        const canvas = event.currentTarget;
        const rect = canvas.getBoundingClientRect();

        const x = Math.floor(
            (event.clientX - rect.left) *
            (canvas.width / rect.width)
        );

        const y = Math.floor(
            (event.clientY - rect.top) *
            (canvas.height / rect.height)
        );

        return {
            x: Math.max(0, Math.min(width - 1, x)),
            y: Math.max(0, Math.min(height - 1, y))
        };
    }

    function handlePointerDown(
        event: PointerEvent<HTMLCanvasElement>
    ) {
        const editor = editorRef.current;

        if (!editor || activePointer.current !== null) return;
        if (event.button !== 0) return;

        stopPlayback(editor);

        const { x, y } = getCoordinates(event);

        event.currentTarget.setPointerCapture(event.pointerId);
        activePointer.current = event.pointerId;

        editor.onMouseDown(x, y, selectedTool === "eraser");

        renderCanvas();
    }

    function handlePointerMove(
        event: PointerEvent<HTMLCanvasElement>
    ) {
        const editor = editorRef.current;

        if (!editor || activePointer.current !== event.pointerId) {
            return;
        }

        stopPlayback(editor);

        const { x, y } = getCoordinates(event);

        editor.onMouseMove(x, y);

        renderCanvas();
    }

    function handlePointerUp(
        event: PointerEvent<HTMLCanvasElement>
    ) {
        if (activePointer.current !== event.pointerId) return;

        activePointer.current = null;

        const editor = editorRef.current;

        if (editor) {
            stopPlayback(editor);
            const { x, y } = getCoordinates(event);

            editor.onMouseUp(x, y);

            renderCanvas();
        }

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }

        onStrokeComplete();
    }

    return (
        <canvas
            ref={canvasRef}
            width={width}
            height={height}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onLostPointerCapture={handlePointerUp}
            style={{
                width: width * zoom,
                height: height * zoom,
                outline: "1px solid gray",
                touchAction: "none",
                cursor: "crosshair"
            }}
        />
    );
}
