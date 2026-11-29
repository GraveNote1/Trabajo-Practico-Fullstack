import { createContext, useCallback, useContext, useState } from "react"
import { api } from "./api"

const AuthContext = createContext()
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem("user")
        return saved ? JSON.parse(saved) : null
    })

    const saveSession = ({ token, user }) => {
        localStorage.setItem("token", token)
        localStorage.setItem("user", JSON.stringify(user))
        setUser(user)
    }

    const updateUser = useCallback((nextUser) => {
        localStorage.setItem("user", JSON.stringify(nextUser))
        setUser(nextUser)
    }, [])

    const login = async (email, password) =>
        saveSession(await api("/auth/login", { method: "POST", body: { email, password } }))

    const register = async (username, email, password, role, adminInviteCode) =>
        saveSession(await api("/auth/register", {
            method: "POST",
            body: { username, email, password, role, adminInviteCode }
        }))

    const refreshProfile = useCallback(async () => {
        const profile = await api("/auth/me")
        updateUser(profile)
        return profile
    }, [updateUser])

    const updateRole = useCallback(async (role) => {
        if (!user) throw new Error("Inicia sesión para cambiar el rol")
        const profile = await api(`/auth/users/${user.id}/role`, { method: "PATCH", body: { role } })
        updateUser(profile)
        return profile
    }, [user, updateUser])

    const logout = () => {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, login, register, logout, refreshProfile, updateRole }}>
            {children}
        </AuthContext.Provider>
    )
}
