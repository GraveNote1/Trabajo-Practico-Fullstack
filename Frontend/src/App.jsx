import { Routes, Route, Link } from "react-router-dom"
import { useAuth } from "./AuthContext"
import Home from "./pages/Home"
import MovieDetail from "./pages/MovieDetail"
import AuthForm from "./pages/AuthForm"

export default function App() {
    const { user, logout } = useAuth()

    return (
        <>
            <header className="nav">
                <Link to="/" className="logo">Cinelog</Link>
                <nav>
                    {user ? (
                        <>
                            <span>Hola, {user.username}</span>
                            <button onClick={logout}>Salir</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">Entrar</Link>
                            <Link to="/register">Crear cuenta</Link>
                        </>
                    )}
                </nav>
            </header>
            <main>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/movie/:id" element={<MovieDetail />} />
                    <Route path="/login" element={<AuthForm mode="login" />} />
                    <Route path="/register" element={<AuthForm mode="register" />} />
                </Routes>
            </main>
        </>
    )
}