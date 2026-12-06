import type { Tool } from "../../types/editor";

interface ToolbarProps {
    selectedTool: Tool;
    onToolChange: (tool: Tool) => void;
    onUndo: () => void;
    onRedo: () => void;
}

export function Toolbar({
    selectedTool,
    onToolChange,
    onUndo,
    onRedo
}: ToolbarProps) {
    return (
        <div style={{ display: "flex", gap: "8px", padding: "10px" }}>
            <button
                onClick={() => onToolChange("brush")}
                aria-pressed={selectedTool === "brush"}
                style={{
                    backgroundColor:
                        selectedTool === "brush" ? "#2563eb" : "#333"
                }}
            >
                Brush
            </button>

            <button
                onClick={() => onToolChange("eraser")}
                aria-pressed={selectedTool === "eraser"}
                style={{
                    backgroundColor:
                        selectedTool === "eraser" ? "#2563eb" : "#333"
                }}
            >
                Eraser
            </button>

            <button onClick={onUndo}>
                Undo
            </button>

            <button onClick={onRedo}>
                Redo
            </button>
        </div>
    );
}