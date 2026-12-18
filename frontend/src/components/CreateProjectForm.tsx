import { useState, type SubmitEvent } from "react";
import type { ProjectCreate } from "../types/project";

interface CreateProjectFormProps {
    onCreate: (project: ProjectCreate) => Promise<void>;
}

export default function CreateProjectForm({onCreate}: CreateProjectFormProps) {
    const [name, setName] = useState("");
    const [width, setWidth] = useState(800);
    const [height, setHeight] = useState(600);
    const [fps, setFps] = useState(12);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ): Promise<void> {
        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        setError(null);

        if (name.trim() === "") {
            setError("Project name cannot be empty");
            return;
        }

        if (!Number.isInteger(width) || width <= 0) {
            setError("Width must be a positive integer");
            return;
        }

        if (!Number.isInteger(height) || height <= 0) {
            setError("Height must be a positive integer");
            return;
        }

        if (!Number.isInteger(fps) || fps < 1 || fps > 60) {
            setError("FPS must be an integer between 1 and 60");
            return;
        }

        setIsSubmitting(true);

        try {
            await onCreate({
                name: name.trim(),
                width,
                height,
                fps
            });
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to create project"
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>Create project</h2>

            <label>
                Project name
                <input
                    type="text"
                    value={name}
                    onChange={event => setName(event.target.value)}
                    required
                />
            </label>

            <label>
                Width
                <input
                    type="number"
                    value={width}
                    onChange={event => setWidth(Number(event.target.value))}
                    min={1}
                    step={1}
                    required
                />
            </label>

            <label>
                Height
                <input
                    type="number"
                    value={height}
                    onChange={event => setHeight(Number(event.target.value))}
                    min={1}
                    step={1}
                    required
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
                />
            </label>

            {error && <p role="alert">{error}</p>}

            <button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Creating..." : "Create project"}
            </button>
        </form>
    );
}