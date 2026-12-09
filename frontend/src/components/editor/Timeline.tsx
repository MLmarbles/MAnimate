import type { FrameInfo } from "../../types/editor";

interface TimelineProps {
    frames: FrameInfo[];
    currentFrameIndex: number;
    onAddFrame: () => void;
    onDuplicateFrame: () => void;
    onRemoveFrame: () => void;
    onSelectFrame: (index: number) => void;
    onNextFrame: () => void;
    onPreviousFrame: () => void;
    onMoveFrameLeft: () => void;
    onMoveFrameRight: () => void;
    isPlaying: boolean;
    fps: number;
    onTogglePlayback: () => void;
    onFPSChange: (fps: number) => void;
    onToggleOnionMode: () => void;
    thumbnails: ReadonlyMap<string, string>;
}

export function Timeline({
    frames,
    currentFrameIndex,
    onAddFrame,
    onDuplicateFrame,
    onRemoveFrame,
    onSelectFrame,
    onNextFrame,
    onPreviousFrame,
    onMoveFrameLeft,
    onMoveFrameRight,
    isPlaying,
    fps,
    onTogglePlayback,
    onFPSChange,
    onToggleOnionMode,
    thumbnails
}: TimelineProps) {
    const isFirstFrame = currentFrameIndex === 0;
    const isLastFrame = currentFrameIndex === frames.length - 1;

    return (
        <section>
            <div>
                <h2>Timeline</h2>
            </div>

            <span>Frame {currentFrameIndex + 1} / {frames.length}</span>

            <div>
                <button onClick={onAddFrame}>
                    add frame
                </button>
                
                <button onClick={onDuplicateFrame}>
                    dupe
                </button>

                <button onClick={onRemoveFrame}>
                    delete
                </button>

                <button onClick={onMoveFrameLeft}>
                    move left
                </button>

                <button onClick={onMoveFrameRight}>
                    move right
                </button>
            </div>

            <div>
                {frames.map(frame => {
                    const thumbnail = thumbnails.get(frame.id);
                    
                    return (
                        <button 
                            key={frame.id}
                            onClick={() => onSelectFrame(frame.index)}
                        >
                            {frame.index + 1}
                            <img src={thumbnail}/>
                        </button>
                    )}
                )}
            </div>


            <div>
                <button
                    onClick={onPreviousFrame}
                    disabled={isFirstFrame}
                >
                    Previous
                </button>

                <button
                    className="editor-button"
                    onClick={onNextFrame}
                    disabled={isLastFrame}
                >
                    Next
                </button>
            </div>

            <div>
                <button onClick={onTogglePlayback}>
                    {isPlaying ? "Pause" : "Play"}
                </button>

                <label htmlFor="fps">FPS:</label>

                <input
                    id="fps"
                    type="number"
                    min={1}
                    max={60}
                    value={fps}
                    onChange={event =>
                        onFPSChange(Number(event.target.value))
                    }
                />
            </div>

            <button onClick={onToggleOnionMode}>ONION</button>
        </section>
    );
}