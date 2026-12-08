#include <emscripten/bind.h>
#include <emscripten/val.h>
#include <cstdint>
#include <stdexcept>
#include <vector>
#include "Editor.hpp"
#include "InitializationMode.hpp"

using namespace emscripten;

EMSCRIPTEN_DECLARE_VAL_TYPE(Uint8Array);

namespace {

Uint8Array copyRGBA(const std::vector<uint8_t>& pixels) {
    return Uint8Array(
        val::global("Uint8Array").new_(val(typed_memory_view(pixels.size(), pixels.data())))
    );
}

Uint8Array exportLayerRGBA(const Editor& editor, int frameIndex, int layerIndex) {
    return copyRGBA(editor.exportLayerRGBA(frameIndex, layerIndex));
}

Uint8Array exportRenderRGBA(Editor& editor) {
    return copyRGBA(editor.exportRenderRGBA());
}

Uint8Array exportFrameRGBA(const Editor& editor, int frameIndex) {
    return copyRGBA(editor.exportFrameRGBA(frameIndex));
}

void restoreLayerPixels(Editor& editor, int frameIndex, int layerIndex, Uint8Array data) {
    editor.requireLoading();
    const val uint8Array = val::global("Uint8Array");
    if (!data.instanceof(uint8Array)) {
        throw std::invalid_argument("restoreLayerPixels requires a Uint8Array");
    }

    const Canvas& canvas = editor.getLayerCanvas(frameIndex, layerIndex);
    const std::size_t expectedLength = canvas.getWidth() * canvas.getHeight() * 4;
    if (data["length"].as<std::size_t>() != expectedLength) {
        throw std::invalid_argument("RGBA size mismatch");
    }

    const val snapshot = uint8Array.new_(data);
    std::vector<uint8_t> pixels(expectedLength);
    if (!pixels.empty()) {
        val(typed_memory_view(pixels.size(), pixels.data()))
            .call<void>("set", snapshot);
    }
    editor.restoreLayerPixels(frameIndex, layerIndex, pixels);
}

}

EMSCRIPTEN_BINDINGS(manimate) {

    register_type<Uint8Array>("Uint8Array");

    enum_<InitializationMode>("InitializationMode")
        .value("Default", InitializationMode::Default)
        .value("Empty", InitializationMode::Empty);

    class_<Editor>("Editor")
        .constructor<int, int>()
        .constructor<int, int, InitializationMode>()
        .function("getWidth", &Editor::getWidth)
        .function("getHeight", &Editor::getHeight)
        .function("isLoading", &Editor::isLoading)
        .function("finishLoading", &Editor::finishLoading)
        .function("addFrame", &Editor::addFrame)
        .function("duplicateFrame", &Editor::duplicateFrame)
        .function("removeCurrentFrame", &Editor::removeCurrentFrame)
        .function("nextFrame", &Editor::nextFrame)
        .function("previousFrame", &Editor::previousFrame)
        .function("getCurrentFrameIndex", &Editor::getCurrentFrameIndex)
        .function("getFrameCount", &Editor::getFrameCount)
        .function("goToFrame", &Editor::goToFrame)
        .function("moveFrameLeft", &Editor::moveFrameLeft)
        .function("moveFrameRight", &Editor::moveFrameRight)
        .function("addLayer", &Editor::addLayer)
        .function("removeCurrentLayer", &Editor::removeCurrentLayer)
        .function("nextLayer", &Editor::nextLayer)
        .function("previousLayer", &Editor::previousLayer)
        .function("selectLayer", &Editor::selectLayer)
        .function("getActiveLayerIndex", &Editor::getActiveLayerIndex)
        .function("getLayerCount", select_overload<int()>(&Editor::getLayerCount))
        .function("getLayerCount", select_overload<int(int) const>(&Editor::getLayerCount))
        .function("moveLayerUp", &Editor::moveLayerUp)
        .function("moveLayerDown", &Editor::moveLayerDown)
        .function("getLayerName", &Editor::getLayerName)
        .function("setLayerName", &Editor::setLayerName)
        .function("changeLayerOpacity", &Editor::changeLayerOpacity)
        .function("toggleLayerVisibility", &Editor::toggleLayerVisibility)
        .function("getLayerOpacity", &Editor::getLayerOpacity)
        .function("isLayerVisible", &Editor::isLayerVisible)
        .function("getFrameId", &Editor::getFrameId)
        .function("getLayerId", &Editor::getLayerId)
        .function("onMouseDown", &Editor::onMouseDown)
        .function("onMouseMove", &Editor::onMouseMove)
        .function("onMouseUp", &Editor::onMouseUp)
        .function("undo", &Editor::undo)
        .function("redo", &Editor::redo)
        .function("togglePlayback", &Editor::togglePlayback)
        .function("isPlaying", &Editor::isPlaying)
        .function("setFPS", &Editor::setFPS)
        .function("getFPS", &Editor::getFPS)
        .function("advancePlaybackFrame", &Editor::advancePlaybackFrame)
        .function("toggleOnionMode", &Editor::toggleOnionMode)
        .function("isOnionMode", &Editor::isOnionMode)
        .function("restoreFrame", &Editor::restoreFrame)
        .function("restoreLayer", &Editor::restoreLayer)
        .function("restoreLayerPixels", &restoreLayerPixels)
        .function("isLayerDirty", &Editor::isLayerDirty)
        .function("getLayerRevision", &Editor::getLayerRevision)
        .function("markLayerClean", &Editor::markLayerClean)
        .function("exportLayerRGBA", &exportLayerRGBA)
        .function("exportFrameRGBA", &exportFrameRGBA)
        .function("exportRenderRGBA", &exportRenderRGBA);
}
