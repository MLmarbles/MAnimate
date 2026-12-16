import { useState, type SubmitEvent } from "react";
import {useAuth} from "../hooks/useAuth";
import { useNavigate, Link } from "react-router-dom";

export default function SignupPage() {
    const {signup} = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("")
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ) {
        event.preventDefault()

        if (isSubmitting) {
            return
        }

        setIsSubmitting(true);
        setError(null);

        try {
            await signup({ email, username, password })
            navigate("/");
        } catch {
            setError(error);
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div>
            <h1>login</h1>

            <form onSubmit={handleSubmit}>
                <label>
                    Email
                    <input
                        type="email"
                        value={email}
                        onChange={event => setEmail(event.target.value)}
                        autoComplete="email"
                        required
                    />
                </label>

                <label>
                    Username
                    <input
                        type="text"
                        value={username}
                        onChange={event => setUsername(event.target.value)}
                        autoComplete="username"
                        required
                    />
                </label>

                <label>
                    Password
                    <input
                        type="password"
                        value={password}
                        onChange={event => setPassword(event.target.value)}
                        autoComplete="current-password"
                        required
                    />
                </label>

                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "signing in..." : "sign in"}
                </button>
            </form>
            <Link to="/login">login to ur account</Link>
        </div>
    )
}