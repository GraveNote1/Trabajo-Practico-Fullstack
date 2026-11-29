import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { api } from "../api"
import { useAuth } from "../AuthContext"
import Poster from "../components/Poster"

const emptyForm = { title: "", year: "", director: "", poster: "" }
const renderStars = (rating) => {
    const filledStars = Math.round(rating)
    return "★".repeat(filledStars) + "☆".repeat(5 - filledStars)
}

export default function Home() {
    const { user } = useAuth()
    const isAdmin = user?.role === "admin"
    const [movies, setMovies] = useState([])
    const [search, setSearch] = useState("")
    const [form, setForm] = useState(emptyForm)
    const [editingId, setEditingId] = useState(null)
    const [error, setError] = useState("")
    const [saving, setSaving] = useState(false)

    const load = () => api("/movies").then(setMovies).catch((err) => setError(err.message))
    useEffect(() => { load() }, [])

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setSaving(true)
        try {
            await api(editingId ? `/movies/${editingId}` : "/movies", {
                method: editingId ? "PUT" : "POST",
                body: { ...form, year: Number(form.year) }
            })
            setForm(emptyForm)
            setEditingId(null)
            await load()
        } catch (err) {
            setError(err.message)
        } finally {
            setSaving(false)
        }
    }

    const handleEdit = (movie) => {
        setEditingId(movie._id)
        setForm({ title: movie.title || "", year: movie.year || "", director: movie.director || "", poster: movie.poster || "" })
        setError("")
        window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" })
    }

    const handleCancelEdit = () => {
        setEditingId(null)
        setForm(emptyForm)
        setError("")
    }

    const handleDelete = async (movie) => {
        if (!window.confirm(`¿Querés borrar “${movie.title}”? Esta acción no se puede deshacer.`)) return
        setError("")
        try {
            await api(`/movies/${movie._id}`, { method: "DELETE" })
            if (editingId === movie._id) handleCancelEdit()
            await load()
        } catch (err) {
            setError(err.message)
        }
    }

    const filtered = movies.filter((m) =>
        m.title.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <>
            <input
                className="search"
                placeholder="Buscar película..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            {error && <p className="error">{error}</p>}

            <div className="grid">
                {filtered.map((m) => (
                    <article key={m._id} className="movie-item">
                        <Link to={`/movie/${m._id}`} className="card">
                            <Poster movie={m} />
                            <strong>{m.title}</strong>
                            <span>{m.year}</span>
                            <span className="card-rating" aria-label={m.totalReviews ? `Promedio ${m.averageRating} de 5, ${m.totalReviews} reseñas` : "Sin reseñas"}>
                                {m.totalReviews
                                    ? <><span className="card-stars">{renderStars(m.averageRating)}</span> {m.averageRating} · {m.totalReviews} {m.totalReviews === 1 ? "reseña" : "reseñas"}</>
                                    : "Sin reseñas"}
                            </span>
                        </Link>
                        {isAdmin && <div className="movie-actions">
                            <button type="button" onClick={() => handleEdit(m)}>Editar</button>
                            <button type="button" className="delete-button" onClick={() => handleDelete(m)}>Borrar</button>
                        </div>}
                    </article>
                ))}
            </div>
            {filtered.length === 0 && <p className="msg">No hay películas todavía.</p>}

            {isAdmin && (
                <form className="panel" onSubmit={handleSubmit}>
                    <h2>{editingId ? "Actualizar película" : "Agregar película"}</h2>
                    <input name="title" placeholder="Título" value={form.title} onChange={handleChange} required />
                    <input name="year" type="number" placeholder="Año" value={form.year} onChange={handleChange} required />
                    <input name="director" placeholder="Director" value={form.director} onChange={handleChange} />
                    <input name="poster" placeholder="URL del póster" value={form.poster} onChange={handleChange} />
                    <button disabled={saving}>{saving ? "Guardando..." : editingId ? "Actualizar película" : "Guardar película"}</button>
                    {editingId && <button type="button" className="cancel-button" onClick={handleCancelEdit}>Cancelar edición</button>}
                </form>
            )}
        </>
    )
}
