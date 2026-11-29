import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../AuthContext"

export default function Profile() {
    const { user, refreshProfile, updateRole } = useAuth()
    const [profile, setProfile] = useState(user)
    const [selectedRole, setSelectedRole] = useState(user?.role || "user")
    const [loading, setLoading] = useState(Boolean(user))
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState("")
    const [message, setMessage] = useState("")
    const isAdmin = profile?.role === "admin"

    useEffect(() => {
        if (!user) return
        refreshProfile()
            .then((freshProfile) => {
                setProfile(freshProfile)
                setSelectedRole(freshProfile.role)
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false))
    }, [user?.id, refreshProfile])

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError("")
        setMessage("")
        setSaving(true)
        try {
            const updatedProfile = await updateRole(selectedRole)
            setProfile(updatedProfile)
            setSelectedRole(updatedProfile.role)
            setMessage("Tu rol se actualizó correctamente.")
        } catch (err) {
            setError(err.message)
            setSelectedRole(profile.role)
        } finally {
            setSaving(false)
        }
    }

    if (!user) {
        return <p className="msg">Inicia sesión para ver tu perfil. <Link to="/login">Entrar</Link></p>
    }

    if (loading) return <p className="msg">Cargando perfil...</p>

    return (
        <section className="panel profile-panel">
            <p className="eyebrow">CUENTA</p>
            <h1>Mi perfil</h1>
            <dl className="profile-details">
                <div><dt>Usuario</dt><dd>{profile?.username || user.username}</dd></div>
                <div><dt>Email</dt><dd>{profile?.email || user.email}</dd></div>
                <div><dt>Rol actual</dt><dd><span className={`role-badge ${isAdmin ? "admin" : "user"}`}>{isAdmin ? "admin" : "user"}</span></dd></div>
            </dl>

            <form className="role-form" onSubmit={handleSubmit}>
                <label htmlFor="profile-role">Seleccionar rol</label>
                <select
                    id="profile-role"
                    value={selectedRole}
                    onChange={(event) => setSelectedRole(event.target.value)}
                    disabled={!isAdmin || saving}
                >
                    <option value="user">user</option>
                    <option value="admin" disabled={!isAdmin}>admin</option>
                </select>
                {isAdmin ? (
                    <button disabled={saving || selectedRole === profile?.role}>
                        {saving ? "Guardando..." : "Guardar rol"}
                    </button>
                ) : (
                    <p className="muted">Solo un administrador puede asignar el rol admin.</p>
                )}
                {error && <p className="error" role="alert">{error}</p>}
                {message && <p className="success" role="status">{message}</p>}
            </form>
        </section>
    )
}
