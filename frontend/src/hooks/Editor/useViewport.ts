import { useEffect, useState, type RefObject, useRef, useLayoutEffect } from "react";

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.25;

export function useViewport(
    viewportRef: RefObject<HTMLDivElement | null>,
    isReady: boolean
) {
    const [zoom, setZoom] = useState(1);
    
    const panStart = useRef<{
        x: number;
        y: number;
        scrollLeft: number;
        scrollTop: number;
    } | null>(null);

    function zoomIn() {
        if (!(zoom+ZOOM_STEP < MIN_ZOOM)) {
            setZoom(zoom+ZOOM_STEP);
        }
    }

    function zoomOut() {
        if (!(zoom-ZOOM_STEP > MAX_ZOOM)) {
            setZoom(zoom-ZOOM_STEP);
        }
    }

    function resetZoom() {
        setZoom(1);
    }

    const pendingScroll = useRef<{
        left: number;
        top: number;
    } | null>(null);

    useEffect(() => {
        if (!isReady) return;

        const viewport = viewportRef.current;
        if (!viewport) return;

        const handlePointerDown = (event: PointerEvent) => {
            if (event.button !== 1) return;

            event.preventDefault();
            panStart.current = {
                x: event.clientX,
                y: event.clientY,
                scrollLeft: viewport.scrollLeft,
                scrollTop: viewport.scrollTop
            };
            viewport.setPointerCapture(event.pointerId);
        };

        const handlePointerMove = (event: PointerEvent) => {
            const start = panStart.current;
            if (!start) return;

            const deltaX = event.clientX - start.x;
            const deltaY = event.clientY - start.y;

            viewport.scrollLeft = start.scrollLeft - deltaX;
            viewport.scrollTop = start.scrollTop - deltaY;
        };

        const handlePointerUp = (event: PointerEvent) => {
            panStart.current = null;

            if (viewport.hasPointerCapture(event.pointerId)) {
                viewport.releasePointerCapture(event.pointerId);
            }
        };

        const handleWheel = (event: WheelEvent) => {
            if (!event.ctrlKey) return;

            event.preventDefault();

            if (event.deltaY === 0) return;

            const newZoom = Math.min(
                MAX_ZOOM,
                Math.max(
                    MIN_ZOOM,
                    zoom + (event.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP)
                )
            );

            if (newZoom === zoom) return;

            const rect = viewport.getBoundingClientRect();

            const mouseX = event.clientX - rect.left;
            const mouseY = event.clientY - rect.top;

            const documentX = (viewport.scrollLeft + mouseX) / zoom;
            const documentY = (viewport.scrollTop + mouseY) / zoom;

            pendingScroll.current = {
                left: documentX * newZoom - mouseX,
                top: documentY * newZoom - mouseY
            };

            setZoom(newZoom);
        };

        viewport.addEventListener("pointerdown", handlePointerDown);
        viewport.addEventListener("pointermove", handlePointerMove);
        viewport.addEventListener("pointerup", handlePointerUp);
        viewport.addEventListener("pointercancel", handlePointerUp);
        viewport.addEventListener("wheel", handleWheel, {
            passive: false
        });

        return () => {
            viewport.removeEventListener("pointerdown", handlePointerDown);
            viewport.removeEventListener("pointermove", handlePointerMove);
            viewport.removeEventListener("pointerup", handlePointerUp);
            viewport.removeEventListener("pointercancel", handlePointerUp);
            viewport.removeEventListener("wheel", handleWheel);
        };
    }, [viewportRef, isReady, zoom]);

    useLayoutEffect(() => {
        const viewport = viewportRef.current;
        const scroll = pendingScroll.current;

        if (!viewport || !scroll) return;

        viewport.scrollLeft = scroll.left;
        viewport.scrollTop = scroll.top;

        pendingScroll.current = null;
    }, [zoom, viewportRef]);

    return {
        zoom,
        zoomIn,
        zoomOut,
        resetZoom
    };
}
