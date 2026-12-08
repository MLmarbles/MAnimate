#pragma once
#include "Timeline.hpp"
#include "BrushTool.hpp"
#include "EraserTool.hpp"
#include "Tool.hpp"
#include "InitializationMode.hpp"
#include <cstdint>
#include <string>

class Editor {
    private:
        Timeline timeline_;
        int activeLayerIndex_;
        bool onionMode_;
        bool isPlaying_;
        int fps_;
        BrushTool brush_;
        EraserTool eraser_;
        Tool* activeTool_;
        bool isLoading_;

    public:
        Editor(int width, int height, InitializationMode mode = InitializationMode::Default);

        void addFrame();
        void duplicateFrame();
        void removeCurrentFrame();
        void nextFrame();
        void previousFrame();
        int getCurrentFrameIndex() const;
        int getFrameCount() const;

        LayerStack& getLayerStack();
        void addLayer();
        void removeCurrentLayer();
        void nextLayer();
        void previousLayer();
        int getActiveLayerIndex() const;

        std::string getLayerName(int layerIndex) const;
        void setLayerName(int layerIndex, const std::string& name);

        void changeLayerOpacity(float amount);
        void toggleLayerVisibility();

        Layer& getActiveLayer();
        void moveLayerUp();
        void moveLayerDown();

        void moveFrameLeft();
        void moveFrameRight();

        void undo();
        void redo();

        void onMouseDown(int x, int y, bool useEraser);
        void onMouseMove(int x, int y);
        void onMouseUp(int x, int y);

        void togglePlayback();
        bool isPlaying() const;
        void setFPS(int fps);
        int getFPS() const;
        void advancePlaybackFrame();

        void toggleOnionMode();
        bool isOnionMode() const;      
        
        Canvas render();
        Canvas render(int index) const;

        void goToFrame(int index);
        void selectLayer(int index);
        int getLayerCount();
        int getLayerCount(int frameIndex) const;
        int getWidth() const;
        int getHeight() const;

        std::string getFrameId(int frameIndex) const;
        std::string getLayerId(int frameIndex, int layerIndex) const;

        bool isLayerDirty(int frameIndex, int layerIndex) const;
        uint64_t getLayerRevision(int frameIndex, int layerIndex) const;
        void markLayerClean(int frameIndex, int layerIndex, uint64_t savedRevision);

        float getLayerOpacity(int frameIndex, int layerIndex) const;
        bool isLayerVisible(int frameIndex, int layerIndex) const;
        const Canvas& getLayerCanvas(int frameIndex, int layerIndex) const;

        // reconstruction
        void restoreFrame(const std::string& frameId);

        void restoreLayer(
            int frameIndex,
            const std::string& layerId,
            const std::string& name,
            float opacity,
            bool visible
        );

        void restoreLayerPixels(
            int frameIndex,
            int layerIndex,
            const std::vector<uint8_t>& data
        );

        // rgba
        std::vector<uint8_t> exportLayerRGBA(
            int frameIndex,
            int layerIndex
        ) const;

        std::vector<uint8_t> exportRenderRGBA();

        // loading
        void finishLoading();

        bool isLoading() const;

        void requireLoading() const;
        void requireReady() const;

        std::vector<uint8_t> exportFrameRGBA(int frameIndex) const;
};

