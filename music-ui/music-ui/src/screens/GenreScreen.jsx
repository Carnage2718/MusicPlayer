
import { useEffect, useState } from "react"
import { Music2, Play, Shuffle, ChevronLeft } from "lucide-react"

import API_BASE, { authfetch } from "../api"
import AppHeader from "../components/AppHeader"
import SongCard from "../components/SongCard"
import { useSongs } from "../context/SongsContext"

import "./GenreScreen.css"

export default function GenreScreen({
  onSelectSong,
  onOpenArtist
}) {

  const [genres, setGenres] = useState([])
  const [selected, setSelected] = useState(null)
  const [songs, setSongs] = useState([])

  const [loadingGenres, setLoadingGenres] = useState(true)
  const [loadingSongs, setLoadingSongs] = useState(false)

  const [isShuffle, setIsShuffle] = useState(false)
  const [isCreatingQueue, setIsCreatingQueue] = useState(false)

  const { playFrom } = useSongs()

  /* =========================
     LOAD GENRES
  ========================= */

  useEffect(() => {

    const load = async () => {

      try {

        const res = await authfetch("/genres")

        if (!res.ok) {
          throw new Error("Failed to load genres")
        }

        const data = await res.json()

        setGenres(data || [])

      } catch (err) {

        console.error("GENRE LOAD ERROR:", err)

      } finally {

        setLoadingGenres(false)

      }

    }

    load()

  }, [])

  /* =========================
     LOAD GENRE SONGS
  ========================= */

  useEffect(() => {

    if (!selected?.id) return

    let cancelled = false

    const load = async () => {

      setLoadingSongs(true)
      setSongs([])

      try {

        const res = await authfetch(
          `/genres/${selected.id}/songs`
        )

        if (!res.ok) {
          throw new Error("Failed to load genre songs")
        }

        const data = await res.json()

        if (!cancelled) {
          setSongs(data || [])
        }

      } catch (err) {

        console.error("GENRE SONG LOAD ERROR:", err)

      } finally {

        if (!cancelled) {
          setLoadingSongs(false)
        }

      }

    }

    load()

    return () => {
      cancelled = true
    }

  }, [selected?.id])

  /* =========================
     SELECT GENRE
  ========================= */

  const openGenre = (genre) => {

    setSongs([])
    setSelected(genre)
    setIsShuffle(false)

  }

  const backToGenres = () => {

    setSelected(null)
    setSongs([])

  }

  /* =========================
     PLAY
  ========================= */

  const playGenre = async () => {

    if (
      isCreatingQueue ||
      !selected ||
      songs.length === 0
    ) {
      return
    }

    setIsCreatingQueue(true)

    try {

      await playFrom(
        `${API_BASE}/queue/from_genre/${selected.id}?shuffle=${isShuffle}`
      )

      window.dispatchEvent(
        new Event("queueUpdated")
      )

    } catch (err) {

      console.error("GENRE PLAY ERROR:", err)

    } finally {

      setIsCreatingQueue(false)

    }

  }

  /* =========================
     GENRE LIST
  ========================= */

  if (!selected) {

    return (

      <div className="genres-screen">

        <AppHeader title="Genres" />

        {loadingGenres ? (

          <div className="genres-loading">
            Loading...
          </div>

        ) : genres.length === 0 ? (

          <div className="genres-empty">
            No genres
          </div>

        ) : (

          <div className="genres-grid">

            {genres.map(genre => (

              <div
                key={genre.id}
                className="genre-card"
                onClick={() => openGenre(genre)}
              >

                <div className="genre-card-icon">
                  <Music2 size={34} />
                </div>

                <div className="genre-card-info">

                  <div className="genre-card-name">
                    {genre.name}
                  </div>

                  <div className="genre-card-count">
                    {genre.song_count} songs
                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    )

  }

  /* =========================
     GENRE DETAIL
  ========================= */

  return (

    <div className="genres-screen genre-detail-screen">

      <div className="genre-detail-header">

        <button
          className="genre-back"
          onClick={backToGenres}
        >
          <ChevronLeft size={23} />
        </button>

        <div className="genre-detail-title">
          {selected.name}
        </div>

      </div>

      {/* GENRE INFO */}

      <div className="genre-detail-info">

        <div className="genre-detail-icon">
          <Music2 size={48} />
        </div>

        <div className="genre-detail-meta">

          <div className="genre-detail-name">
            {selected.name}
          </div>

          <div className="genre-detail-count">
            {selected.song_count} songs
          </div>

        </div>

      </div>

      {/* CONTROLS */}

      <div className="genres-controls">

        <button
          className="genres-play"
          onClick={playGenre}
          disabled={
            isCreatingQueue ||
            loadingSongs ||
            songs.length === 0
          }
        >
          <Play size={18} />
          {isCreatingQueue ? "Loading..." : "Play"}
        </button>

        <button
          className={`genres-shuffle ${
            isShuffle ? "active" : ""
          }`}
          onClick={() => setIsShuffle(prev => !prev)}
        >
          <Shuffle size={18} />
          Shuffle
        </button>

      </div>

      {/* SONGS */}

      <div className="genre-detail-songs">

        {loadingSongs ? (

          <div className="genres-loading">
            Loading...
          </div>

        ) : songs.length === 0 ? (

          <div className="genres-empty">
            No songs
          </div>

        ) : (

          songs.map(song => (

            <SongCard
              key={song.song_id}
              song={{
                id: song.song_id,
                title: song.title,
                main: song.main,
                ft: song.ft,
                artists: song.artists,
                artist_id: song.artist_id,
                image: song.cover_url,
                url: song.url
              }}
              onSelectSong={onSelectSong}
              onOpenArtist={onOpenArtist}
            />

          ))

        )}

      </div>

    </div>

  )

}
