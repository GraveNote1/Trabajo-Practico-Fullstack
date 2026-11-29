export default function Poster({ movie }) {
    return movie.poster ? (
        <img className="poster" src={movie.poster} alt={movie.title} />
    ) : (
        <div className="poster empty">{movie.title}</div>
    )
}