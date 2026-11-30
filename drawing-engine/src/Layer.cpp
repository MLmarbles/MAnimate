#include "Layer.hpp"
#include "History.hpp"
#include "UUID.h"
#include <algorithm>
#include <stdexcept>
#include <utility>

Layer::Layer(int width, int height) 
    : Layer(width, height, UUID::generate()) {}

Layer::Layer(int width, int height, std::string id)
    : id_(std::move(id)), canvas_(width, height) {}

const std::string& Layer::getId() const {
    return id_;
}

Layer Layer::duplicate() const {
    Layer duplicate = *this;
    duplicate.id_ = UUID::generate();
    duplicate.revision_ = 1;
    duplicate.savedRevision_ = 0;
    return duplicate;
}

void Layer::setOpacity(float opacity) {
    opacity_ = std::clamp(opacity_ + opacity, 0.0f, 1.0f);
}

void Layer::toggleVisible() {
    visible_ = !visible_;
}

float Layer::getOpacity() const {
    return opacity_;
}

bool Layer::isVisible() const {
    return visible_;
}

void Layer::setVisible(bool visible) {
    visible_ = visible;
}

Canvas& Layer::getCanvas() {
    return canvas_;
}

const Canvas& Layer::getCanvas() const {
    return canvas_;
}

History& Layer::getHistory() {
    return history_;
}

const std::string& Layer::getName() const {
    return name_;
}

void Layer::setName(const std::string& name) {
    if (name_ != name) {
        name_ = name;
        markDirty();
    }
}

void Layer::markDirty() {
    ++revision_;
}

bool Layer::isDirty() const {
    return revision_ != savedRevision_;
}

void Layer::markClean(uint64_t savedRevision) {
    if (savedRevision > revision_) {
        throw std::invalid_argument("invalid saved revision");
    }

    savedRevision_ = std::max(savedRevision_, savedRevision);
}

uint64_t Layer::getRevision() const {
    return revision_;
}
