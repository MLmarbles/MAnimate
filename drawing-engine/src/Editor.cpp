#include "Editor.hpp"
#include "Color.hpp"
#include <algorithm>
#include <string>
#include "InitializationMode.hpp"
#include <stdexcept>

Editor::Editor(int width, int height, InitializationMode mode) 
    : timeline_(width, height, mode),
      activeLayerIndex_(0),
      onionMode_(true),
      isPlaying_(false),
      fps_(12),
      brush_(),
      eraser_(),
      activeTool_(nullptr),
      isLoading_(mode == InitializationMode::Empty)
{}

void Editor::addFrame() {
    requireReady();
    timeline_.addFrame();
    activeLayerIndex_ = 0;
}

void Editor::duplicateFrame() {
    requireReady();
    timeline_.duplicateFrame();
    activeLayerIndex_ = 0;
}

void Editor::removeCurrentFrame() {
    requireReady();
    timeline_.removeFrame(timeline_.getCurrentFrameIndex());
    activeLayerIndex_ = 0;
}

void Editor::nextFrame() {
    requireReady();
    timeline_.nextFrame();
    activeLayerIndex_ = 0;
}

void Editor::previousFrame() {
    requireReady();
    timeline_.previousFrame();
    activeLayerIndex_ = 0;
}

int Editor::getCurrentFrameIndex() const {
    requireReady();
    return timeline_.getCurrentFrameIndex();
}

int Editor::getFrameCount() const {
    return timeline_.getFrameCount();
}

LayerStack& Editor::getLayerStack() {
    requireReady();
    return timeline_.getCurrentFrame().getLayerStack();
}

void Editor::addLayer() {
    requireReady();
    getLayerStack().addLayer();
    int layerIndexes = getLayerStack().getLayerIndexes();

    getLayerStack().getLayer(layerIndexes).getCanvas().clear(
        Color{0, 0, 0, 0}.pack()
    );

    activeLayerIndex_ = layerIndexes;
}

void Editor::removeCurrentLayer() {
    requireReady();
    if (getLayerStack().getLayerIndexes() > 0) {
        getLayerStack().removeLayer(activeLayerIndex_);
        activeLayerIndex_ = std::min(
            activeLayerIndex_,
            getLayerStack().getLayerIndexes()
        );
    }
}

void Editor::nextLayer() {
    requireReady();
    if (activeLayerIndex_ < getLayerStack().getLayerIndexes()) {
        activeLayerIndex_++;
    }
}

void Editor::previousLayer() {
    requireReady();
    if (activeLayerIndex_ > 0) {
        activeLayerIndex_--;
    }
}

int Editor::getActiveLayerIndex() const {
    requireReady();
    return activeLayerIndex_;
}

void Editor::changeLayerOpacity(float amount) {
    requireReady();
    Layer& layer = getActiveLayer();
    layer.setOpacity(layer.getOpacity() + amount);
}

std::string Editor::getLayerName(int layerIndex) const {
    requireReady();
    return timeline_.getCurrentFrame().getLayerStack().getLayer(layerIndex).getName();
}

void Editor::setLayerName(int layerIndex, const std::string& name) {
    getLayerStack().getLayer(layerIndex).setName(name);
}

void Editor::toggleLayerVisibility() {
    requireReady();
    getActiveLayer().toggleVisible();
}

Layer& Editor::getActiveLayer() {
    requireReady();
    return getLayerStack().getLayer(activeLayerIndex_);
}

void Editor::moveLayerUp() {
    requireReady();
    int newIndex = activeLayerIndex_ + 1;

    if (newIndex <= getLayerStack().getLayerIndexes()) {
        getLayerStack().moveLayer(activeLayerIndex_, newIndex);
        activeLayerIndex_ = newIndex;
    }
}

void Editor::moveLayerDown() {
    requireReady();
    int newIndex = activeLayerIndex_ - 1;

    if (newIndex >= 0) {
        getLayerStack().moveLayer(activeLayerIndex_, newIndex);
        activeLayerIndex_ = newIndex;
    }
}

void Editor::moveFrameLeft() {
    requireReady();
    int index = timeline_.getCurrentFrameIndex();

    if (index > 0) {
        timeline_.moveFrame(index, index - 1);
    }
}

void Editor::moveFrameRight() {
    requireReady();
    int index = timeline_.getCurrentFrameIndex();

    if (index < timeline_.getFrameCount() - 1) {
        timeline_.moveFrame(index, index + 1);
    }
}

void Editor::undo() {
    requireReady();
    Layer& layer = getLayerStack().getLayer(activeLayerIndex_);
    layer.getHistory().undo(layer.getCanvas());
    layer.markDirty();
}

void Editor::redo() {
    requireReady();
    Layer& layer = getLayerStack().getLayer(activeLayerIndex_);
    layer.getHistory().redo(layer.getCanvas());
    layer.markDirty();
}

void Editor::onMouseDown(int x, int y, bool useEraser) {
    requireReady();
    if (isPlaying_) return;
    Layer& layer = getActiveLayer();
    Canvas& canvas = layer.getCanvas();
    activeTool_ = useEraser ? static_cast<Tool*>(&eraser_) : &brush_;
    layer.getHistory().save(canvas);
    activeTool_->onMouseDown(canvas, x, y);
    layer.markDirty();
}

void Editor::onMouseMove(int x, int y) {
    requireReady();
    if (isPlaying_) return;
    if (activeTool_ != nullptr) {
        activeTool_->onMouseMove(getActiveLayer().getCanvas(), x, y);
        getActiveLayer().markDirty();
    }
}

void Editor::onMouseUp(int x, int y) {
    requireReady();
    if (isPlaying_) return;
    if (activeTool_ != nullptr) {
        activeTool_->onMouseUp(getActiveLayer().getCanvas(), x, y);
        activeTool_ = nullptr;
        getActiveLayer().markDirty();
    }
}

void Editor::togglePlayback() {
    requireReady();
    isPlaying_ = !isPlaying_;
}

bool Editor::isPlaying() const {
    requireReady();
    return isPlaying_;
}

void Editor::setFPS(int fps) {
    fps_ = std::clamp(fps, 1, 60);
}

int Editor::getFPS() const {
    return fps_;
}

void Editor::advancePlaybackFrame() {
    requireReady();
    if (timeline_.getCurrentFrameIndex() == timeline_.getFrameCount() - 1) {
        timeline_.goToFrame(0);
    } else {
        timeline_.nextFrame();
    }
    activeLayerIndex_ = std::min(activeLayerIndex_, getLayerStack().getLayerIndexes());
}

void Editor::toggleOnionMode() {
    requireReady();
    onionMode_ = !onionMode_;
}

bool Editor::isOnionMode() const {
    requireReady();
    return onionMode_;
}

Canvas Editor::render() {
    requireReady();
    Canvas composite = getLayerStack().composite();
    Canvas displayCanvas(composite.getWidth(), composite.getHeight());
    displayCanvas.clear(Color{255, 255, 255, 255}.pack());

    if (onionMode_ && !isPlaying_) {
        Frame* previous = timeline_.getPreviousFrame();
        if (previous != nullptr) {
            Canvas previousCanvas = previous->getLayerStack().composite();
            for (std::size_t y = 0; y < previousCanvas.getHeight(); ++y) {
                for (std::size_t x = 0; x < previousCanvas.getWidth(); ++x) {
                    Color top = Color::unpack(previousCanvas.getPixel(x, y));
                    Color bottom = Color::unpack(displayCanvas.getPixel(x, y));
                    displayCanvas.setPixel(x, y, Color::blend(top, bottom, 0.25f).pack());
                }
            }
        }
    }

    for (std::size_t y = 0; y < composite.getHeight(); ++y) {
        for (std::size_t x = 0; x < composite.getWidth(); ++x) {
            Color top = Color::unpack(composite.getPixel(x, y));
            Color bottom = Color::unpack(displayCanvas.getPixel(x, y));
            displayCanvas.setPixel(x, y, Color::blend(top, bottom, 1.0f).pack());
        }
    }
    return displayCanvas;
}

Canvas Editor::render(int index) const {
    requireReady();
    Canvas composite = timeline_.getFrame(index).getLayerStack().composite();
    Canvas displayCanvas(composite.getWidth(), composite.getHeight());
    displayCanvas.clear(Color{255, 255, 255, 255}.pack());

    for (std::size_t y = 0; y < composite.getHeight(); ++y) {
        for (std::size_t x = 0; x < composite.getWidth(); ++x) {
            Color top = Color::unpack(composite.getPixel(x, y));
            Color bottom = Color::unpack(displayCanvas.getPixel(x, y));
            displayCanvas.setPixel(x, y, Color::blend(top, bottom, 1.0f).pack());
        }
    }
    return displayCanvas;
}

void Editor::goToFrame(int index) {
    requireReady();
    activeLayerIndex_ = 0;
    timeline_.goToFrame(index);
}

void Editor::selectLayer(int newIndex) {
    requireReady();
    if (newIndex >= 0 && newIndex <= getLayerStack().getLayerIndexes()) {
        activeLayerIndex_ = newIndex;
    }
}

int Editor::getLayerCount() {
    requireReady();
    return timeline_.getCurrentFrame().getLayerStack().getLayerIndexes()+1;
}

int Editor::getLayerCount(int frameIndex) const {
    return timeline_.getFrame(frameIndex)
        .getLayerStack()
        .getLayerIndexes() + 1;
}

int Editor::getWidth() const {
    return timeline_.getWidth();
}

int Editor::getHeight() const {
    return timeline_.getHeight();
}

std::string Editor::getFrameId(int frameIndex) const {
    return timeline_.getFrame(frameIndex).getId();
}

std::string Editor::getLayerId(int frameIndex, int layerIndex) const {
    return timeline_.getFrame(frameIndex).getLayerStack().getLayer(layerIndex).getId();
}

bool Editor::isLayerDirty(int frameIndex, int layerIndex) const {
    return timeline_.getFrame(frameIndex).getLayerStack().getLayer(layerIndex).isDirty();
}

uint64_t Editor::getLayerRevision(int frameIndex, int layerIndex) const {
    return timeline_.getFrame(frameIndex).getLayerStack().getLayer(layerIndex).getRevision();
}

void Editor::markLayerClean(int frameIndex, int layerIndex, uint64_t savedRevision) {
    timeline_.getFrame(frameIndex).getLayerStack().getLayer(layerIndex).markClean(savedRevision);
}

float Editor::getLayerOpacity(int frameIndex, int layerIndex) const {
    return timeline_.getFrame(frameIndex).getLayerStack().getLayer(layerIndex).getOpacity();
}

bool Editor::isLayerVisible(int frameIndex, int layerIndex) const {
    return timeline_.getFrame(frameIndex).getLayerStack().getLayer(layerIndex).isVisible();
}

const Canvas& Editor::getLayerCanvas(int frameIndex, int layerIndex) const {
    return timeline_.getFrame(frameIndex).getLayerStack().getLayer(layerIndex).getCanvas();
}

// r

void Editor::restoreFrame(const std::string& frameId) {
    requireLoading();
    Frame frame(
        getWidth(),
        getHeight(),
        frameId,
        InitializationMode::Empty
    );

    timeline_.addFrame(std::move(frame));
}

void Editor::restoreLayer(
    int frameIndex,
    const std::string& layerId,
    const std::string& name,
    float opacity,
    bool visible
    ) {
    requireLoading();
      Layer layer(timeline_.getWidth(), timeline_.getHeight(), layerId);
      
      layer.setName(name);
      layer.setOpacity(opacity);
      layer.setVisible(visible);

      timeline_.getFrame(frameIndex).getLayerStack().addLayer(std::move(layer));
    }


void Editor::restoreLayerPixels(
    int frameIndex,
    int layerIndex,
    const std::vector<uint8_t>& data
) {
    requireLoading();
    Layer& layer = timeline_.getFrame(frameIndex)
        .getLayerStack().getLayer(layerIndex);

    layer.getCanvas().importRGBA(data);
    layer.markClean(layer.getRevision());
}

std::vector<uint8_t> Editor::exportLayerRGBA(
    int frameIndex,
    int layerIndex
) const {
    requireReady();
    return getLayerCanvas(frameIndex, layerIndex).exportRGBA();
}

std::vector<uint8_t> Editor::exportRenderRGBA() {
    requireReady();
    return render().exportRGBA();
}

void Editor::finishLoading() {
    requireLoading();
    if (getFrameCount() == 0) {
        throw std::logic_error("Project must contain at least one frame");
    }

    for (int i = 0; i < getFrameCount(); ++i) {
        if (getLayerCount(i) == 0) {
            throw std::logic_error("Every frame must contain at least one layer");
        }
    }

    for (int i = 0; i < getFrameCount(); ++i) {
        for (int j = 0; j < getLayerCount(i); ++j) {
            markLayerClean(i, j, getLayerRevision(i, j));
        }
    }

    timeline_.goToFrame(0);
    activeLayerIndex_ = 0;
    isLoading_ = false;
}

bool Editor::isLoading() const {
    return isLoading_;
}

// guard clauses
void Editor::requireLoading() const {
    if (!isLoading_) {
        throw std::logic_error("Editor is not loading");
    }
}

void Editor::requireReady() const {
    if (isLoading_) {
        throw std::logic_error("Editor is still loading");
    }
}

std::vector<uint8_t> Editor::exportFrameRGBA(int frameIndex) const {
    requireReady();
    return render(frameIndex).exportRGBA();
}