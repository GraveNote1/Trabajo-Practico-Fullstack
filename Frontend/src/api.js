const API_URL = (import.meta.env.VITE_API_URL || "https://trabajo-practico-fullstack.onrender.com/api").replace(/\/$/, "")

export const api = async (path, { method = "GET", body } = {}) => {
    const token = localStorage.getItem("token")

    const res = await fetch(`${API_URL}${path}`, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` })
        },
        body: body ? JSON.stringify(body) : undefined
    })

    const data = await res.json()
    if (!res.ok) throw new Error(data.error || data.message || "Error en la petición")
    return data
}
