cmake_minimum_required(VERSION 3.16)

project(DrawingEngine LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_library(drawing_engine_core STATIC
    src/Editor.cpp
    src/Canvas.cpp
    src/Drawing.cpp
    src/BrushTool.cpp
    src/EraserTool.cpp
    src/History.cpp
    src/Layer.cpp
    src/LayerStack.cpp
    src/Frame.cpp
    src/Timeline.cpp
    utils/UUID.cpp
)

target_include_directories(drawing_engine_core PUBLIC
    include
    utils
)

if(EMSCRIPTEN)

    target_compile_options(drawing_engine_core PUBLIC -fexceptions)

    add_executable(drawing_engine_web
        bindings/bindings.cpp
    )

    target_link_libraries(drawing_engine_web PRIVATE
        drawing_engine_core
    )

    target_link_options(drawing_engine_web PRIVATE
        --bind
        --no-entry
        --profiling-funcs
        -sMODULARIZE=1
        -sEXPORT_ES6=1
        -sALLOW_MEMORY_GROWTH=1
        -fexceptions
        -sEXPORTED_RUNTIME_METHODS=getExceptionMessage,decrementExceptionRefcount
        --emit-tsd "${CMAKE_CURRENT_BINARY_DIR}/drawing_engine_web.d.ts"
    )

    set_target_properties(drawing_engine_web PROPERTIES
        SUFFIX ".js"
    )

else()

    find_package(SDL3 CONFIG REQUIRED)

    add_executable(drawing_engine
        src/main.cpp
        src/ImageWriter.cpp
    )

    target_link_libraries(drawing_engine PRIVATE
        drawing_engine_core
        SDL3::SDL3
    )

endif()
