import { apiRequest } from "./client"
import type { ProjectCreate, ProjectUpdate, ProjectResponse, ProjectDetailResponse } from "../types/project"

export function createProject(project: ProjectCreate): Promise<ProjectResponse> {
    return apiRequest<ProjectResponse>("/project/create", {
        method: "POST",
        json: project,
        credentials: "include"   
    });
}

export function updateProject(project: ProjectUpdate, projectId: number): Promise<ProjectResponse> {
    return apiRequest<ProjectResponse>(`/project/${projectId}`, {
        method: "PATCH",
        json: project,
        credentials: "include"
    });
}

export function getProjects(): Promise<ProjectResponse[]> {
    return apiRequest<ProjectResponse[]>("/project", {
        method: "GET"
    });
}

export function getProject(projectId: number): Promise<ProjectDetailResponse> {
    return apiRequest<ProjectDetailResponse>(`/project/${projectId}`, {
        method: "GET"
    });
}

export function deleteProject(projectId: number): Promise<void> {
    return apiRequest<void>(`/project/${projectId}`, {
        method: "DELETE"
    }, "void");
}