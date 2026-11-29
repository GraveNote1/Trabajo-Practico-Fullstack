import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../AuthContext"

export default function AuthForm({ mode }) {
    const isLogin = mode === "login"
    const { login, register } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({ username: "", email: "", password: "", role: "user", adminInviteCode: "" })
    const [error, setError] = useState("")

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        try {
            if (isLogin) await login(form.email, form.password)
            else await register(form.username, form.email, form.password, form.role, form.adminInviteCode)
            navigate("/")
        } catch (err) {
            setError(err.message)
        }
    }

    return (
        <form className="panel narrow" onSubmit={handleSubmit}>
            <h2>{isLogin ? "Entrar" : "Crear cuenta"}</h2>
            {!isLogin && (
                <>
                    <input name="username" placeholder="Usuario" value={form.username} onChange={handleChange} required />
                    <label className="field-label" htmlFor="register-role">Tipo de cuenta</label>
                    <select id="register-role" name="role" value={form.role} onChange={handleChange}>
                        <option value="user">Usuario (user)</option>
                        <option value="admin">Administrador (admin)</option>
                    </select>
                    {form.role === "admin" && (
                        <>
                            <input
                                name="adminInviteCode"
                                type="password"
                                autoComplete="off"
                                placeholder="Código de invitación admin"
                                value={form.adminInviteCode}
                                onChange={handleChange}
                                required
                            />
                            <p className="muted">Para crear una cuenta admin se necesita el código configurado en el servidor.</p>
                        </>
                    )}
                </>
            )}
            <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
            <input name="password" type="password" placeholder="Contraseña (mín. 6)" value={form.password} onChange={handleChange} required />
            {error && <p className="error">{error}</p>}
            <button>{isLogin ? "Entrar" : "Registrarme"}</button>
        </form>
    )
}
