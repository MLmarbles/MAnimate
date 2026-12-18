import { useState, type SubmitEvent } from "react";
import { Link } from "react-router-dom";
import type { ProjectResponse, ProjectUpdate } from "../types/project";

interface ProjectCardProps {
    project: ProjectResponse;
    onChange: (project: ProjectUpdate, id: number) => Promise<void>;
    onDelete: (id: number) => Promise<void>;
}

export default function ProjectCard({project, onChange, onDelete}: ProjectCardProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState(project.name ?? "");
    const [fps, setFps] = useState(project.fps);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    function startEditing(): void {
        setName(project.name ?? "");
        setFps(project.fps);
        setError(null);
        setIsEditing(true);
    }

    async function handleChange(event: SubmitEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();

        if (isSaving) {
            return;
        }

        setError(null);

        const updates: ProjectUpdate = {};

        if (name !== (project.name ?? "") && name.trim() === "") {
            setError("Project name cannot be empty");
            return;
        }

        if (!Number.isInteger(fps) || fps < 1 || fps > 60) {
            setError("FPS must be an integer between 1 and 60");
            return;
        }

        if (name.trim() !== (project.name ?? "")) {
            updates.name = name.trim();
        }
        if (fps !== project.fps) {
            updates.fps = fps;
        }

        if (Object.keys(updates).length === 0) {
            setIsEditing(false);
            return;
        }

        setIsSaving(true);

        try {
            await onChange(updates, project.id);
            setIsEditing(false);
        } catch (error) {
            setError(error instanceof Error ? error.message : "Failed to update project");
        } finally {
            setIsSaving(false);
        }
    }

    async function handleDelete(): Promise<void> {
        if (isSaving || isDeleting) {
            return;
        }

        if (!window.confirm(`Delete "${project.name ?? "Untitled project"}"? This cannot be undone.`)) {
            return;
        }

        setError(null);
        setIsDeleting(true);

        try {
            await onDelete(project.id);
        } catch (error) {
            setError(error instanceof Error ? error.message : "Failed to delete project");
        } finally {
            setIsDeleting(false);
        }
    }

    return (
        <div key={project.id}>
            <Link to={`/editor/${project.id}`}>
                <h3>{project.name ?? "Untitled project"}</h3>
            </Link>

            <p>{project.width} × {project.height}</p>
            <p>{project.fps} FPS</p>
            <p>
                Last edited: {
                    new Date(project.updated_at).toLocaleString()
                }
            </p>
            {isEditing ? (
                <form onSubmit={handleChange}>
                    <label>
                        Project name
                        <input
                            type="text"
                            value={name}
                            onChange={event => setName(event.target.value)}
                            disabled={isSaving}
                        />
                    </label>
                    <label>
                        FPS
                        <input
                            type="number"
                            value={fps}
                            onChange={event => setFps(Number(event.target.value))}
                            min={1}
                            max={60}
                            step={1}
                            required
                            disabled={isSaving}
                        />
                    </label>
                    <button type="submit" disabled={isSaving}>
                        {isSaving ? "Saving..." : "Save changes"}
                    </button>
                    <button type="button" onClick={() => setIsEditing(false)} disabled={isSaving}>
                        Cancel
                    </button>
                </form>
            ) : (
                <>
                    <button type="button" onClick={startEditing} disabled={isDeleting}>
                        Edit project
                    </button>
                    <button type="button" onClick={handleDelete} disabled={isDeleting}>
                        {isDeleting ? "Deleting..." : "Delete project"}
                    </button>
                </>
            )}
            {error && <p role="alert">{error}</p>}
        </div>
    )
}
