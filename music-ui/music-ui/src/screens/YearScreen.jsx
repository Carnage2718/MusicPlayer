
import { useEffect, useRef, useState } from "react"
import { Play, Shuffle } from "lucide-react"

import API_BASE, { authfetch } from "../api"

import SongCard from "../components/SongCard"
import AppHeader from "../components/AppHeader"

import { useSongs } from "../context/SongsContext"

import "./YearScreen.css"

export default function YearScreen({
  onSelectSong,
  onOpenArtist
}) {

  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [creatingQueue, setCreatingQueue] = useState(false)
  const yearRefs = useRef({})

  const { playFrom } = useSongs()


  // =========================
  // LOAD
  // =========================

  useEffect(() => {

    const loadSongs = async () => {

      try {

        const res = await authfetch(
          "/songs/by_release_year"
        )

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`)
        }

        const data = await res.json()

        setGroups(data)

      } catch (err) {

        console.error(
          "Year songs fetch error:",
          err
        )

        setError("Failed to load songs")

      } finally {

        setLoading(false)

      }

    }

    loadSongs()

  }, [])

  // =========================
  // PLAY QUEUE
  // =========================

  const playYear = async (group, shuffle) => {

    if (creatingQueue) return

    setCreatingQueue(true)

    try {

      const endpoint =
        `${API_BASE}/queue/from_release_year` +
        `?start_year=${group.start_year}` +
        `&end_year=${group.end_year}` +
        `&shuffle=${shuffle}`

      await playFrom(endpoint)

    } finally {

      setCreatingQueue(false)

    }

  }

// =========================
// JUMP TO YEAR
// =========================

    const jumpToYear = (label) => {

    const el = yearRefs.current[label]

    if (!el) return

    const headerHeight = parseInt(
        getComputedStyle(document.documentElement)
        .getPropertyValue("--header-height")
    ) || 72

    const OFFSET = 12

    requestAnimationFrame(() => {

        const y =
        el.getBoundingClientRect().top +
        window.scrollY -
        headerHeight -
        OFFSET

        window.scrollTo({
        top: y,
        behavior: "smooth"
        })

    })

    }

  // =========================
  // UI
  // =========================

  return (

    <div className="screen year-screen">

      <AppHeader title="Release Year" />

      {error && (
        <div className="year-error">
          {error}
        </div>
      )}

      {loading && (
        <div className="year-loading">
          Loading songs...
        </div>
      )}

      {!loading && !error && groups.length === 0 && (
        <div className="year-empty">
          No songs found
        </div>
      )}

        <div className="year-list">

        {groups.map(group => (

          <section
            className="year-group"
            key={group.label}
            ref={el => yearRefs.current[group.label] = el}
          >

            {/* HEADER */}

            <div className="year-header">

              <h2>
                {group.label}
              </h2>

              <div className="year-actions">

                <button
                  className="year-action"
                  onClick={() => playYear(group, false)}
                  disabled={creatingQueue || !group.songs.length}
                  aria-label={`Play ${group.label}`}
                >
                  <Play size={19} />
                </button>

                <button
                  className="year-action"
                  onClick={() => playYear(group, true)}
                  disabled={creatingQueue || !group.songs.length}
                  aria-label={`Shuffle ${group.label}`}
                >
                  <Shuffle size={19} />
                </button>

              </div>

            </div>

            {/* SONGS */}

            <div className="year-songs">

              {group.songs.map(song => (

                <div
                  className="year-song"
                  key={song.id}
                >

                  <SongCard
                    song={{
                      id: song.id,
                      title: song.title,
                      main: song.main,
                      ft: song.ft,
                      artists: song.artists,
                      image: song.image,
                      url: song.url
                    }}
                    onSelectSong={onSelectSong}
                    onOpenArtist={onOpenArtist}
                  />

                </div>

              ))}

            </div>

            <div className="year-count">
              {group.songs.length} songs
            </div>

          </section>

        ))}

      </div>
        
        {/* =========================
            YEAR BAR
        ========================= */}

        {!loading && !error && groups.length > 0 && (

        <div className="year-bar">

            {groups.map(group => {

            const shortLabel = (() => {

                if (group.label === "1900s") return "19s"
                if (group.label === "2000s") return "00s"
                if (group.label === "2010s") return "10s"

                return group.label.slice(-2)

            })()

            return (

                <div
                key={group.label}
                className="year-index"
                onClick={() => jumpToYear(group.label)}
                title={group.label}
                >
                {shortLabel}
                </div>

            )

            })}

        </div>

        )}

    </div>

  )

}
