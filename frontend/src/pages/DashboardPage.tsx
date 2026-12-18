import { useNavigate } from "react-router-dom";
import { useProjects } from "../hooks/useProjects";
import { useAuth } from "../hooks/useAuth";
import { useState } from "react";
import CreateProjectForm from "../components/CreateProjectForm";
import ProjectCard from "../components/ProjectCard";
import { createProject, deleteProject, updateProject } from "../api/project";
import type { ProjectCreate, ProjectUpdate } from "../types/project";

export default function DashboardPage() {
    const { projects, isLoading, error, fetchProjects } = useProjects();
    const { user, logout } = useAuth();

    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [logoutError, setLogoutError] = useState<string | null>(null);

    async function handleLogout(): Promise<void> {
        if (isLoggingOut) {
            return;
        }

        setIsLoggingOut(true);
        setLogoutError(null);

        try {
            await logout();
        } catch (error) {
            setLogoutError(
                error instanceof Error
                    ? error.message
                    : "Logout failed"
            );
        } finally {
            setIsLoggingOut(false);
        }
    }

    const navigate = useNavigate();

    async function handleCreate(project: ProjectCreate): Promise<void> {
        const createdProject = await createProject(project);

        navigate(`/editor/${createdProject.id}`);
    }

    async function handleChange(project: ProjectUpdate, id: number): Promise<void> {
        await updateProject(project, id);
        await fetchProjects();
    }

    async function handleDelete(id: number): Promise<void> {
        await deleteProject(id);
        await fetchProjects();
    }

    return (
        <div>
            <header>
                <h1>MAnimate</h1>
                <p>Welcome, {user?.username}</p>
                <button onClick={handleLogout} disabled={isLoggingOut}>
                    Logout
                </button>
                {logoutError && <p role="alert">{logoutError}</p>}
            </header>

            <main>
                <CreateProjectForm onCreate={handleCreate}/>
                <h2>My projects</h2>
                    {isLoading && <p>Loading projects...</p>}
                    {error && <p role="alert">{error}</p>}
                    {projects.map(project => (
                        <ProjectCard
                            key={project.id}
                            project={project}
                            onChange={handleChange}
                            onDelete={handleDelete}
                        />
                    ))}
            </main>
        </div>
    );
}
