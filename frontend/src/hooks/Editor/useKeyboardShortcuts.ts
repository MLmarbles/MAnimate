import { useEffect } from "react";
//import type { Tool } from "../types/editor";

interface KeyboardShortcutActions {
    //onToolChange: (tool: Tool) => void;
    onUndo: () => void;
    onRedo: () => void;
    //onTogglePlayback: () => void;
    //onPreviousFrame: () => void;
    //onNextFrame: () => void;
    //onToggleOnionMode: () => void;
}

export function useKeyboardShortcuts(
    actions: KeyboardShortcutActions) {
    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            const target = event.target;
            
            if (
                target instanceof HTMLElement &&
                (
                    target.closest("input, textarea, select") ||
                    target.isContentEditable
                )
            ) {
                return;
            }

            const modifier = event.ctrlKey;
            const key = event.key.toLowerCase();

            if (event.altKey) return;

            if (modifier && key === "z") {
                event.preventDefault();
                actions.onUndo();
                return;
            }

            if (modifier && key === "y") {
                event.preventDefault();
                actions.onRedo();
                return;
            }

            if (modifier) return;

            // other shortcuts tbd
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener(
                "keydown",
                handleKeyDown
            );
        };
    }, [actions]);
}