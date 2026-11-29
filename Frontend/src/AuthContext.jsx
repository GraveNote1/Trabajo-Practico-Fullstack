import { createContext, useContext, useState } from "react"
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

    const login = async (email, password) =>
        saveSession(await api("/auth/login", { method: "POST", body: { email, password } }))

    const register = async (username, email, password) =>
        saveSession(await api("/auth/register", { method: "POST", body: { username, email, password } }))

    const logout = () => {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    )
}