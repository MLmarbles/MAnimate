export interface ProjectCreate {
    name: string;
    width?: number;
    height?: number;
    fps?: number;
}

export interface ProjectUpdate {
    name?: string;
    fps?: number;
}

export interface ProjectResponse {
    id: number;
    name: string | null;
    owner_id: number;
    created_at: string;
    updated_at: string;
    width: number;
    height: number;
    fps: number;
}

export interface ProjectDetailResponse extends ProjectResponse {
    frames: FrameDetailResponse[];
}

export interface FrameDetailResponse {
    id: string;
    project_id: number;
    position: number;
    layers: LayerResponse[];
}

export interface LayerResponse {
    id: string;
    frame_id: string;
    name: string | null;
    position: number;
    visible: boolean;
    opacity: number;
    storage_key: string | null;
}
