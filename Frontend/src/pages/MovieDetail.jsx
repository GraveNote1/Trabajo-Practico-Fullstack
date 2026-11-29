import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import { api } from "../api"
import { useAuth } from "../AuthContext"
import Poster from "../components/Poster"

const stars = (n) => "★".repeat(Math.floor(n)) + (n % 1 ? "½" : "")

export default function MovieDetail() {
    const { id } = useParams()
    const { user } = useAuth()
    const [movie, setMovie] = useState(null)
    const [reviews, setReviews] = useState([])
    const [rating, setRating] = useState(4)
    const [comment, setComment] = useState("")
    const [error, setError] = useState("")

    const load = async () => {
        try {
            const [m, r] = await Promise.all([api(`/movies/${id}`), api(`/reviews/movie/${id}`)])
            setMovie(m)
            setReviews(r)
        } catch (err) {
            setError(err.message)
        }
    }
    useEffect(() => { load() }, [id])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        try {
            await api("/reviews", { method: "POST", body: { movie: id, rating: Number(rating), comment } })
            setComment("")
            load()
        } catch (err) {
            setError(err.message)
        }
    }

    const handleDelete = async (reviewId) => {
        try {
            await api(`/reviews/${reviewId}`, { method: "DELETE" })
            load()
        } catch (err) {
            setError(err.message)
        }
    }

    if (!movie) return <p className="msg">{error || "Cargando..."}</p>

    return (
        <>
            <Link to="/" className="back">← Volver</Link>

            <section className="detail">
                <Poster movie={movie} />
                <div>
                    <h1>{movie.title} <small>{movie.year}</small></h1>
                    {movie.director && <p className="muted">Dirigida por {movie.director}</p>}
                    {movie.description && <p>{movie.description}</p>}
                    <p className="avg">
                        {movie.averageRating
                            ? `${stars(movie.averageRating)} ${movie.averageRating} (${movie.totalReviews} reviews)`
                            : "Sin reviews todavía"}
                    </p>
                </div>
            </section>

            {error && <p className="error">{error}</p>}

            {user ? (
                <form className="panel" onSubmit={handleSubmit}>
                    <h2>Tu review</h2>
                    <select value={rating} onChange={(e) => setRating(e.target.value)}>
                        {[0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map((n) => (
                            <option key={n} value={n}>{stars(n)} {n}</option>
                        ))}
                    </select>
                    <textarea
                        placeholder="¿Qué te pareció?"
                        maxLength={1000}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                    />
                    <button>Publicar review</button>
                </form>
            ) : (
                <p className="msg"><Link to="/login">Inicia sesión</Link> para dejar tu review.</p>
            )}

            <section>
                <h2>Reviews</h2>
                {reviews.map((r) => (
                    <article key={r._id} className="review">
                        <div>
                            <strong>{r.author?.username || "Usuario eliminado"}</strong>
                            <span className="stars"> {stars(r.rating)}</span>
                        </div>
                        {r.comment && <p>{r.comment}</p>}
                        {user && r.author?._id === user.id && (
                            <button className="link" onClick={() => handleDelete(r._id)}>Borrar</button>
                        )}
                    </article>
                ))}
                {reviews.length === 0 && <p className="msg">Sé el primero en opinar.</p>}
            </section>
        </>
    )
}