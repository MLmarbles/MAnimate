import { useState, useCallback } from "react";
import type { RefObject } from "react";
import type { Editor } from "../../engine/wasm/drawing_engine_web.js";
import { generateFrameThumbnail } from "../../engine/thumbnail.js";

export function useFrameThumbnails(
    editorRef: RefObject<Editor | null>
) {
    const [thumbnails, setThumbnails] = useState<Map<string, string>>(new Map()); 
    const THUMBNAIL_WIDTH = 80;
    const THUMBNAIL_HEIGHT = 60;

    const initializeThumbnails = useCallback(() => {
        const editor = editorRef.current;
        if (!editor) return;

        const initialThumbnails = new Map<string, string>();

        for (let i = 0; i < editor.getFrameCount(); i++) {
            const frameId = editor.getFrameId(i);

            const thumbnail = generateFrameThumbnail(
                editor,
                i,
                THUMBNAIL_WIDTH,
                THUMBNAIL_HEIGHT
            );

            initialThumbnails.set(frameId, thumbnail);
        }

        setThumbnails(initialThumbnails);
    }, [editorRef]);

    function updateThumbnail(frameIndex: number) {
        const editor = editorRef.current;
        if (!editor) return;
        
        const frameId = editor.getFrameId(frameIndex);
        const thumbnail = generateFrameThumbnail(
            editor,
            frameIndex,
            THUMBNAIL_WIDTH,
            THUMBNAIL_HEIGHT
        );

        setThumbnails(previous => {
            const updated = new Map(previous);
            updated.set(frameId, thumbnail);
            return updated;
        });
    }

    function removeThumbnail(frameId: string) {
        setThumbnails(previous => {
            const updated = new Map(previous);

            updated.delete(frameId);

            return updated;
        });
    }

    return {
        thumbnails,
        initializeThumbnails,
        updateThumbnail,
        removeThumbnail
    };
}
