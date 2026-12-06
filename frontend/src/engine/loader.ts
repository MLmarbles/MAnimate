import createModule from "./wasm/drawing_engine_web.js";
import type { MainModule } from "./wasm/drawing_engine_web.js";
import wasmUrl from "./wasm/drawing_engine_web.wasm?url";

let modulePromise: Promise<MainModule> | null = null;

export function loadEngine(): Promise<MainModule> {
    if (modulePromise === null) {
        modulePromise = createModule({
            locateFile: (path: string, prefix: string) => {
                if (path.endsWith(".wasm")) {
                    return wasmUrl;
                }

                return prefix + path;
            }
        }).catch((error: unknown) => {
            modulePromise = null;
            throw error;
        });
    }

    return modulePromise;
}