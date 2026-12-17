import { Link } from "react-router-dom";
import { useProjects } from "../hooks/useProjects";
import { useAuth } from "../hooks/useAuth";
import { useState } from "react";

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

    return (
        <div>
            <header>
                <h1>MAnimate</h1>
                <p>Welcome, {user?.username}</p>
                <button onClick={handleLogout}>
                    Logout
                </button>
            </header>

            <main>
                <h2>My projects</h2>
                    {projects.map(project => (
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
                        </div>
                    ))}
            </main>
        </div>
    );
}