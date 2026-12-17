import { useState, useEffect, useCallback } from "react";
import { getProjects } from "../api/project";
import type { ProjectResponse } from "../types/project";

export function useProjects() {
    const [projects, setProjects] = useState<ProjectResponse[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProjects = useCallback(async (): Promise<void> => {
        setIsLoading(true);
        setError(null);

        try {
            const projects = await getProjects();
            setProjects(projects);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to load projects"
            );
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        let ignore = false;

        async function loadInitialProjects(): Promise<void> {
            try {
                const projects = await getProjects();
                if (!ignore) {
                    setProjects(projects);
                }
            } catch (error) {
                if (!ignore) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Failed to load projects"
                    );
                }
            } finally {
                if (!ignore) {
                    setIsLoading(false);
                }
            }
        }

        void loadInitialProjects();

        return () => {
            ignore = true;
        };
    }, []);

    return {
        projects,
        isLoading,
        error,
        fetchProjects
    };
}
