import { useState, useRef, useEffect, useCallback } from "react";
import { loadEngine } from "../../engine/loader.js";
import { getEditorSnapshot } from "../../engine/snapshot.js";
import type { Editor } from "../../engine/wasm/drawing_engine_web.js";
import type { EditorSnapshot } from "../../types/editor.js";

export function useEditor(width: number, height: number) {
    const editorRef = useRef<Editor | null>(null);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const [snapshot, setSnapshot] = useState<EditorSnapshot | null>(null);
    const [renderVersion, setRenderVersion] = useState(0);

    const refreshSnapshot = useCallback(() => {
        const editor = editorRef.current;

        if (!editor) return;

        setSnapshot(getEditorSnapshot(editor));
    }, []);

    const requestRedraw = useCallback(() => {
        setRenderVersion(previous => previous + 1);
    }, []);

    const synchronize = useCallback(() => {
        refreshSnapshot();
        requestRedraw();
    }, [refreshSnapshot, requestRedraw]);

    useEffect(() => {
        let cancelled = false;
        let editor: Editor | null = null;

        async function initialize() {
            setIsLoading(true);
            setError(null);
            setSnapshot(null);

            try {
                const module = await loadEngine();

                if (cancelled) return;

                editor = new module.Editor(width, height);

                const initialSnapshot = getEditorSnapshot(editor);

                editorRef.current = editor;

                setSnapshot(initialSnapshot);
                setIsLoading(false);
            } catch (error: unknown) {
                if (cancelled) return;

                if (editor !== null) {
                    editor.delete();
                    editor = null;
                }

                setError(
                    error instanceof Error
                        ? error
                        : new Error(String(error))
                );

                setIsLoading(false);
            }
        }

        void initialize();

        return () => {
            cancelled = true;

            if (editor !== null) {
                if (editorRef.current === editor) {
                    editorRef.current = null;
                }

                editor.delete();
                editor = null;
            }
        };
    }, [width, height]);

    return {
        editorRef,
        isLoading,
        error,
        snapshot,
        renderVersion,
        refreshSnapshot,
        requestRedraw,
        synchronize
    };
}