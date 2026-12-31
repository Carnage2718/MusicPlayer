import { useEffect, useCallback } from "react"
import { Play, Music, LogOut, Settings } from "lucide-react"
import API_BASE, { authfetch }from "../api"
import { useSongs } from "../context/SongsContext"
import AppHeader from "../components/AppHeader"
import TextScroller from "../components/TextScroller"
import "./HomeScreen.css"


export default function HomeScreen({
  onSelectSong,
  openArtist,
  openAlbum,
  onOpenDebug,
  onOpenYear
}) {

  const { playFrom, homeData, setHomeData } = useSongs()

  const data = homeData || {
    recent: [],
    trending: [],
    albums: [],
    artists: []
  }


  /* =========================
     LOAD（最適化）
  ========================= */

  useEffect(() => {

    if (homeData && homeData.recent?.length) return

    let mounted = true

    const load = async () => {
      const res = await authfetch(`/home`)
      const d = await res.json()

      if (!mounted) return

      setHomeData({
        recent: d.recent || [],
        trending: d.trending || [],
        albums: d.albums || [],
        artists: d.artists || []
      })
    }

    load()

    return () => { mounted = false }

  }, [homeData])

  /* =========================
     HOMEEVENT
  ========================= */

  const HomeEvent = () => {
    playFrom(`${API_BASE}/queue/from_recent`)
  }

  /* =========================
     STATION CARD（構造維持）
  ========================= */

  const StationCard = ({
    title,
    artists,
    image,
    onClick,
    onArtistClick
  }) => (

    <div className="station-card" onClick={onClick}>

      <div className="station-cover">
        {image
          ? <img src={image} />
          : (
            <div className="station-placeholder">
              <Music size={80} color="#30ff7a"/>
            </div>
          )
        }
      </div>

      <TextScroller
        text={title}
        className="station-title"
      />

      <div className="station-subtitle">

        {Array.isArray(artists) && artists.length > 0 && (

          (() => {

            const main = artists.filter(a => (a.role || "") === "main")
            const feat = artists.filter(a => (a.role || "") === "featuring")

            return (
              <>
                {main.map((a, i) => (
                  <span
                    key={`${a.id ?? a.name}-${i}`}
                    className="artist-link"
                    onClick={(e) => {
                      e.stopPropagation()
                      onArtistClick && onArtistClick(a)
                    }}
                  >
                    {a.name}
                    {i < main.length - 1 && ", "}
                  </span>
                ))}

                {feat.length > 0 && " ft. "}

                {feat.map((a, i) => (
                  <span
                    key={a.id}
                    className="artist-link"
                    onClick={(e) => {
                      e.stopPropagation()
                      onArtistClick && onArtistClick(a)
                    }}
                  >
                    {a.name}
                    {i < feat.length - 1 && ", "}
                  </span>
                ))}
              </>
            )

          })()

        )}

      </div>

    </div>
  )

  /* =========================
     UI（完全維持）
  ========================= */

  return (

    <div className="screen">

      <AppHeader 
        title="Home"
        rightAction={
          <div className="home-header-actions">
            <Settings
              size={20}
              className="home-debug-button"
              onClick={() => {
                onOpenDebug && onOpenDebug()
              }}
            />
          
            <LogOut
              size={20}
              onClick={()=>{
                localStorage.clear()
                sessionStorage.clear()
                window.location.reload()
              }}
            />

          </div>
          
        } 
      />

      <div className="bottom-countermeasure">

        {/* HERO */}
        <div className="hero-row">          
          <div
            className="hero-card hero-main"
            onClick={onOpenYear}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                onOpenYear()
              }
            }}
          >

            <div className="hero-text">

              <div className="hero-tag">
                EXPLORE
              </div>

              <div className="hero-title">
                Music Through Time
              </div>

              <div className="hero-desc">
                Discover songs by decade and year
              </div>

            </div>

          </div>


          <div className="shuffle-card" onClick={HomeEvent}>

            {/* 🔥 BLOB維持（重要） */}
            <div className="blob blob1"></div>
            <div className="blob blob2"></div>
            <div className="blob blob3"></div>
            <div className="blob blob4"></div>
            <div className="blob blob5"></div>
            <div className="blob blob6"></div>

            <div className="shuffle-center">
              <Play size={40} />
            </div>

          </div>

        </div>

        {/* CONTINUE */}
        <section className="home-section">

          <div className="section-title">
            Continue Listening
          </div>

          {data.recent?.length > 0 ? (

            <div className="horizontal-scroll">

              {data.recent.map(song => (

                <StationCard
                  key={`${song.song_id}-${song.title}`}
                  title={song.title}
                  artists={song.artists}
                  image={song.image}
                  onClick={() => onSelectSong({ id: song.song_id })}
                  onArtistClick={(artist) => openArtist({
                    id: artist.id,
                    name: artist.name
                  })}
                />

              ))}

            </div>

          ) : (

            <div className="empty-home-section">
              none
            </div>

          )}

        </section>
        {/* TRENDING */}
        <section className="home-section">

          <div className="section-title">
            Trending Now
          </div>

          <div className="horizontal-scroll">

            {data.trending.map(song => (

              <StationCard
                key={song.song_id}
                title={song.title}
                artists={song.artists}
                image={song.image}
                onClick={() => onSelectSong({ id: song.song_id })}
                onArtistClick={(artist) => openArtist({
                  id: artist.id,
                  name: artist.name
                })}
              />

            ))}

          </div>

        </section>

        {/* ARTISTS */}
        <section className="home-section">

          <div
            className="section-title clickable"
            onClick={() => openArtist(null)}
          >
            Popular Artists
          </div>

          <div className="horizontal-scroll">

            {data.artists.map(artist => (

              <StationCard
                key={artist.artist_id}
                title={artist.name}
                artists={[{name: `${artist.song_count} songs`, role: "main"}]} // 🔥 曲数表示追加
                image={artist.image}
                onClick={() => openArtist({
                  id: artist.artist_id,
                  name: artist.name
                })}
              />

            ))}

          </div>

        </section>

        {/* ALBUMS */}
        <section className="home-section">

          <div
            className="section-title clickable"
            onClick={() => openAlbum(null)}
          >
            Popular Albums
          </div>

          <div className="horizontal-scroll">

            {data.albums.map(album => (

              <StationCard
                key={album.id}
                title={album.name}
                artists={album.artists}
                image={album.image}
                onClick={() => openAlbum(album)}
                onArtistClick={() => openArtist({
                  id: album.artists[0].id,
                  name: album.artists[0].name
                })}
              />

            ))}

          </div>

        </section>

      </div>

    </div>
  )
}