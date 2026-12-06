import { useState, useRef, useEffect } from "react";
import { loadEngine } from "../engine/loader";
import type { Editor } from "../engine/wasm/drawing_engine_web.js";

export function useEditor(width: number, height: number) {
    const editorRef = useRef<Editor | null>(null);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        let cancelled = false;
        let editor: Editor | null = null;

        async function initialize() {
            setIsLoading(true);
            setError(null);

            try {
                const module = await loadEngine();

                if (cancelled) return;

                editor = new module.Editor(width, height);
                editorRef.current = editor;

                setIsLoading(false);
            } catch (error: unknown) {
                if (cancelled) return;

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
        error
    };
}