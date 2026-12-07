import type { LayerInfo } from "../../types/editor";
import "../../index.css";

interface LayerPanelProps {
    layers: LayerInfo[];
    activeLayerIndex: number;
    onAddLayer: () => void;
    onRemoveLayer: () => void;
    onSelectLayer: (index: number) => void;
    onRenameLayer: (index: number, name: string) => void;
    onToggleVisibility: (index: number) => void;
    onOpacityChange: (opacity: number) => void;
    onMoveLayerUp: () => void;
    onMoveLayerDown: () => void;
}

export function LayerPanel({
    layers,
    activeLayerIndex,
    onAddLayer,
    onRemoveLayer,
    onSelectLayer,
    onRenameLayer,
    onToggleVisibility,
    onOpacityChange,
    onMoveLayerUp,
    onMoveLayerDown
}: LayerPanelProps) {
    const activeLayer = layers[activeLayerIndex];

    return (
        <aside className="w-[250px] p-3 text-white">
            <h2 className="text-x1 font-semibold">Layers</h2>

            <div className="flex gap-2">
                <button onClick={onAddLayer}>
                    Add
                </button>

                <button onClick={onRemoveLayer}>
                    Delete
                </button>
            </div>

            <div className="mt-3">
                {[...layers].reverse().map(layer => (
                    <div
                        key={layer.id}
                        className={`flex gap-1.5 p-2 ${
                            layer.index === activeLayerIndex
                                ? "bg-blue-600"
                                : "bg-[#333]"
                        }`}
                    >
                        <button
                            onClick={() =>
                                onToggleVisibility(layer.index)
                            }
                        >
                            {layer.visible ? "Hide" : "Show"}
                        </button>

                        <input
                            className="w-[100px]"
                            value={layer.name}
                            onFocus={() =>
                                onSelectLayer(layer.index)
                            }
                            onChange={event =>
                                onRenameLayer(
                                    layer.index,
                                    event.target.value
                                )
                            }
                        />

                        <button
                            onClick={() =>
                                onSelectLayer(layer.index)
                            }
                        >
                            Select
                        </button>
                    </div>
                ))}
            </div>
            
            {activeLayer && (
                <div className="mt-4">
                    <label>
                        Opacity: {Math.round(activeLayer.opacity * 100)}%
                    </label>

                    <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.01}
                        value={activeLayer.opacity}
                        onChange={event =>
                            onOpacityChange(Number(event.target.value))
                        }
                    />
                </div>
            )}

            <div className="flex gap-2">
                <button
                    onClick={onMoveLayerUp}
                    disabled={activeLayerIndex >= layers.length - 1}
                >
                    Move Up
                </button>

                <button
                    onClick={onMoveLayerDown}
                    disabled={activeLayerIndex <= 0}
                >
                    Move Down
                </button>
            </div>
        </aside>
    );
}