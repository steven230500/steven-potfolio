"use client"

import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react"
import Link from "next/link"
import dynamic from "next/dynamic"
import { CHAPTERS, type ChapterId } from "@/lib/harbor/chapters"
import { ArrowLeft, BookOpen, Camera, Check, ChevronRight, Languages, Pause, Settings2, Compass, DoorOpen, Map, MessageCircle, Moon, Sun, Volume2, VolumeX, X } from "lucide-react"
import { useHarborAudio } from "@/hooks/use-harbor-audio"
import { useLanguage } from "@/lib/language-context"
import type { mountHarbor } from "@/lib/harbor/game"
import { districts, exits, type District, type Stop } from "@/lib/harbor/plaza"
import { buildings, type Building, restore, saveKey, type WeatherMode, type FortMission } from "@/lib/harbor/progress"
import { Arrival } from "./arrival"
import { Honors, Room } from "./exploration"
import { Weather } from "./weather"
import { Finale } from "./finale"
import { Legends } from "./legends"
import { Atlas } from "./atlas"
import { ProjectDossier } from "./project-dossier"
import { PostcardDownload } from "./postcard-download"
import { Archive } from "./archive"
import { Cartography } from "./cartography"
import { Neighbor } from "./neighbor"
import { Booking } from "./booking"
import { Residence } from "./residence"
import { Projection } from "./projection"
import { Stamp } from "./stamp"
import styles from "./harbor.module.css"

const TravelCamera = dynamic(() => import("./travel-camera").then(m => m.TravelCamera), {
  loading: () => <progress aria-label="Cámara / Camera" />,
})

const ChapterGuide = dynamic(() => import("@/components/site/chapter-guide").then(m => m.ChapterGuide), {
  loading: () => <progress aria-label="Capítulos / Chapters" />,
})

type Panel = Exclude<Stop, "gate" | "archive"> | "help" | "journal" | "atlas" | "chapters" | "finale" | "arrival" | "camera"
type Engine = ReturnType<typeof mountHarbor>
const destinations = {
  agency: "reserday", residence: "ihabitar", projection: "introduce",
  cartography: "what-to-do-cartagena", calendar: "casa-vida", clinic: "reformar-ips", privacy: "grupo-la-fe",
}
type Mission = keyof typeof destinations

function Extras({ name, title, children }: { name: string; title: string; children: ReactNode }) {
  return <details className={styles.extras} data-section={name}>
    <summary>{title}<ChevronRight size={18} aria-hidden /></summary>
    {children}
  </details>
}

function MissionLink({ mission, es }: { mission: Mission; es: boolean }) {
  const [copied, setCopied] = useState(false)
  const [manual, setManual] = useState("")
  async function copy() {
    const url = new URL("/puerto", window.location.origin)
    url.searchParams.set("mision", destinations[mission])
    try {
      await navigator.clipboard.writeText(url.href)
      setCopied(true)
    } catch {
      setManual(url.href)
    }
  }
  return <div className={styles.share}>
    <button type="button" onClick={copy} aria-live="polite">
      {copied ? (es ? "Enlace copiado" : "Link copied") : (es ? "Copiar enlace de la misión" : "Copy mission link")}
    </button>
    {manual && <input readOnly aria-label={es ? "Enlace de la misión" : "Mission link"} value={manual} onFocus={event => event.currentTarget.select()} />}
  </div>
}

function clearDestination() {
  const address = new URL(location.href)
  if (address.searchParams.has("mision") || address.searchParams.has("mapa")) {
    address.searchParams.delete("mapa")
    address.searchParams.delete("mision")
    history.replaceState(history.state, "", address)
  }
}

export function Harbor() {
  const { language, toggleLanguage } = useLanguage()
  const es = language === "es"
  const { enabled, toggle, play } = useHarborAudio()
  const surface = useRef<HTMLDivElement>(null)
  const stickPointer = useRef<number | null>(null)
  const joystick = useRef<HTMLDivElement>(null)
  const mapButton = useRef<HTMLButtonElement>(null)
  const journalButton = useRef<HTMLButtonElement>(null)
  const markers = useRef({} as Record<Stop, HTMLElement>)
  const engine = useRef<Engine | null>(null)
  const returningToAtlas = useRef(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading")
  const [panel, setPanel] = useState<Panel | null>(null)
  const [view, setView] = useState<HTMLCanvasElement | null>(null)
  const [guiding, setGuiding] = useState<Stop | "ground" | null>(null)
  const [nearby, setNearby] = useState<Stop | null>(null)
  const [met, setMet] = useState(false)
  const [boarded, setBoarded] = useState(false)
  const [repaired, setRepaired] = useState(false)
  const [projected, setProjected] = useState(false)
  const [bay, setBay] = useState(false)
  const [chapters, setChapters] = useState<ChapterId[]>([])
  const [tactics, setTactics] = useState<string[]>([])
  const [seals, setSeals] = useState<FortMission[]>([])
  const [still, setStill] = useState(false)
  const [weather, setWeather] = useState<WeatherMode>("clear")
  const [legends, setLegends] = useState<District[]>([])
  const [discoveries, setDiscoveries] = useState<Building[]>([])
  const [beacon, setBeacon] = useState(false)
  const [night, setNight] = useState(false)
  const [district, setDistrict] = useState<District>("pegasos")
  const port = district === "pegasos"
  const hasNeighbor = port || district === "getsemani"
  const names = { pegasos: "Los Pegasos", getsemani: "Getsemaní", sanfelipe: "San Felipe", vault: es ? "Archivo" : "Archive" }
  const ready = status === "ready"
  const entries = [
    { stop: "agency", name: "Reserday", title: es ? "Pasaje a Isla Grande" : "Passage to Isla Grande", done: boarded },
    { stop: "residence", name: "iHabitar", title: es ? "Casa Añil" : "Indigo House", done: repaired },
    { stop: "projection", name: "Introduce", title: es ? "Luces de la Trinidad" : "Lights of La Trinidad", done: projected },
    { stop: "cartography", name: "What to do Cartagena", title: es ? "La ruta del vigía" : "The lookout’s route", done: seals.includes("cartography") },
    { stop: "calendar", name: "Casa Vida", title: es ? "Una hora libre" : "An hour to spare", done: seals.includes("calendar") },
    { stop: "clinic", name: "Reformar IPS", title: es ? "La conexión" : "The connection", done: seals.includes("clinic") },
    { stop: "privacy", name: "Grupo La Fe", title: es ? "Bajo reserva" : "In confidence", done: seals.includes("privacy") },
  ] as const
  const completed = entries.filter(entry => entry.done).length
  const finished = completed === entries.length
  const hasPostcard = boarded && repaired && projected
  const localEntries = entries.filter(entry => entry.stop in districts[district].stops)
  const objective = localEntries.find(entry => !entry.done)
  const mission: Stop = objective?.stop === "agency" && !met ? "talk"
    : objective?.stop ?? (district === "sanfelipe" && seals.length < 4 ? "archive"
      : district === "vault" && seals.length === 4 && !hasPostcard ? entries.find(entry => !entry.done)?.stop ?? "gate"
      : "gate")
  const currentMission = entries.find(entry => entry.stop === panel)
  const nextMission = objective ?? entries.find(entry => !entry.done)
  const missionList = nextMission ? [nextMission, ...entries.filter(entry => entry !== nextMission)] : entries
  const missions = es ? "Misiones" : "Missions"
  const settings = es ? "Ajustes" : "Settings"
  const atlas = es ? "Mapa de Cartagena" : "Map of Cartagena"
  const journal = es ? "Diario de viaje" : "Travel journal"
  const progress = `${completed}/${entries.length}`
  const sound = es ? "Sonido ambiental" : "Ambient sound"
  const help = es ? "Ajustes y ayuda" : "Settings and help"
  const captain = es ? "Hablar con Tomás" : "Talk to Tomás"
  const enter = es ? "Entrar a Reserday" : "Enter Reserday"
  const back = !hasNeighbor ? (es ? "Volver a " : "Back to ") + names[district] : port ? (es ? "Volver al puerto" : "Back to the harbor") : (es ? "Volver a la plaza" : "Back to the plaza")
  const other = names[exits[district]]
  const neighborName = port ? "Rosa" : "Nico"
  const nightLabel = es ? "Modo nocturno" : "Night mode"
  const headings: Record<Panel, [string, string]> = {
    camera: [names[district], es ? "Cámara de viaje" : "Travel camera"],
    arrival: [es ? "Mar Caribe" : "Caribbean Sea", "Cartagena de Indias"],
    finale: [es ? "Misión final" : "Final mission", es ? "El faro de la bahía" : "The bay lighthouse"],
    chapters: [atlas, es ? "Capítulos" : "Chapters"],
    atlas: [es ? "Viaje rápido" : "Fast travel", atlas],
    cartography: [es ? "San Felipe · Cartografía" : "San Felipe · Cartography", "What to do Cartagena"],
    calendar: [names.vault, "Casa Vida"],
    clinic: [names.vault, "Reformar IPS"],
    privacy: [names.vault, "Grupo La Fe"],
    neighbor: [port ? (es ? "Vendedora de frutas" : "Fruit vendor") : (es ? "Músico de Getsemaní" : "Getsemaní musician"), neighborName],
    talk: [es ? "Capitán del puerto" : "Harbor master", "Tomás"],
    help: ["Cartagena", settings],
    journal: [journal, missions],
    projection: ["Getsemaní · La Trinidad", "Introduce"],
    residence: ["Getsemaní · Casa Añil", "iHabitar"],
    agency: [es ? "Agencia de pasadías" : "Day trip agency", "Reserday"],
  }
  const labels: Record<Stop, string> = {
    archive: es ? "Bajar al archivo" : "Enter the archive",
    cartography: es ? "Trazar la ruta" : "Plot the route",
    calendar: es ? "Abrir Casa Vida" : "Open Casa Vida",
    clinic: es ? "Abrir Reformar IPS" : "Open Reformar IPS",
    privacy: es ? "Abrir Grupo La Fe" : "Open Grupo La Fe",
    neighbor: (es ? "Hablar con " : "Talk to ") + neighborName,
    talk: captain, agency: enter, gate: (es ? "Ir a " : "Go to ") + other,
    projection: es ? "Entrar a Introduce" : "Enter Introduce",
    residence: es ? "Entrar a iHabitar" : "Enter iHabitar",
  }

  const pins: Record<Stop, string> = {
    gate: other, neighbor: neighborName, talk: "Tomás", agency: "Reserday", projection: "Introduce", residence: "iHabitar",
    archive: names.vault, cartography: es ? "Mapas" : "Maps", calendar: es ? "Agenda" : "Calendar",
    clinic: es ? "Botica" : "Clinic", privacy: es ? "Cofre" : "Chest",
  }

  function earn(name: FortMission) {
    setSeals(previous => previous.includes(name) ? previous : [...previous, name])
    play("success")
  }

  const releaseStick = useCallback(() => {
    const id = stickPointer.current
    if (id === null) return
    stickPointer.current = null
    const control = joystick.current
    if (control?.hasPointerCapture(id)) control.releasePointerCapture(id)
    control?.style.removeProperty("--horizontal")
    control?.style.removeProperty("--vertical")
    engine.current?.steer({ x: 0, y: 0 })
  }, [])

  useEffect(() => {
    window.addEventListener("blur", releaseStick)
    window.addEventListener("resize", releaseStick)
    return () => {
      window.removeEventListener("blur", releaseStick)
      window.removeEventListener("resize", releaseStick)
    }
  }, [releaseStick])

  const open = useCallback((next: Panel) => {
    releaseStick()
    engine.current?.pause(true)
    if (next === "camera") setView(engine.current?.cameraView() ?? null)
    else if (next !== "arrival" && next !== "help" && next !== "journal" && next !== "atlas" && next !== "chapters") play(next === "talk" || next === "neighbor" ? "talk" : "door")
    setPanel(next)
  }, [play, releaseStick])

  useEffect(() => {
    let active = true
    import("@/lib/harbor/game").then(({ mountHarbor }) => {
      if (!active || !surface.current) return
      const saved = restore()
      const params = new URLSearchParams(location.search)
      const slug = params.get("mision")
      const mission = (Object.keys(destinations) as Mission[]).find(key => destinations[key] === slug)
      const initial = mission
        ? (Object.keys(districts) as District[]).find(key => mission in districts[key].stops)
        : saved?.district
      setDistrict(initial ?? "pegasos")
      if (saved) {
        setDiscoveries(saved.discoveries)
        setChapters(saved.chapters)
        setTactics(saved.tactics)
        setWeather(saved.weather)
        setLegends(saved.legends)
        setBeacon(saved.beacon)
        setSeals(saved.seals)
        setStill(saved.still)
        setNight(saved.night)
        setMet(saved.met)
        setBoarded(saved.boarded)
        setRepaired(saved.repaired)
        setProjected(saved.projected)
      }
      let pending = mission
      engine.current = mountHarbor(surface.current, {
        weather: saved?.weather ?? "clear",
        still: saved?.still ?? false,
        night: saved?.night ?? false,
        initial: initial ?? "pegasos",
        travel: next => { releaseStick(); setDistrict(next); play("door") },
        showPanel: next => {
          const trigger = next === "atlas" ? mapButton : journalButton
          trigger.current?.focus({ preventScroll: true })
          open(next)
        },
        ready: () => {
          setStatus("ready")
          if (mission) engine.current?.visit(mission)
          else if (params.get("mapa") === "1") open("atlas")
          else if (!saved?.hasGame && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) open("arrival")
        },
        failed: () => setStatus("failed"),
        guiding: target => {
          if (pending && pending !== target) {
            pending = undefined
            clearDestination()
          }
          setGuiding(target)
        },
        nearby: setNearby,
        markers: markers.current,
        step: () => play("step"),
        arrive: stop => {
          pending = undefined
          open(stop)
        },
      })
    }).catch(() => { if (active) setStatus("failed") })
    return () => {
      active = false
      engine.current?.destroy()
      engine.current = null
    }
  }, [play, open, releaseStick])

  useEffect(() => {
    if (ready) engine.current?.setWeather(weather)
  }, [ready, weather])

  useEffect(() => {
    if (!ready) return
    try { localStorage.setItem(saveKey, JSON.stringify({ district, seals, met, boarded, repaired, projected, night, still, weather, legends, beacon, chapters, tactics, discoveries })) } catch {}
  }, [ready, district, seals, met, boarded, repaired, projected, night, still, weather, legends, beacon, chapters, tactics, discoveries])

  useEffect(() => {
    const modal = dialog.current
    if (!panel || !modal) return
    if (!modal.open) modal.showModal()
    else {
      modal.scrollTop = 0
      if (panel === "atlas" && returningToAtlas.current) {
        modal.querySelector<HTMLButtonElement>("[data-guide]")?.focus()
        returningToAtlas.current = false
      } else if (panel !== "chapters" || !modal.contains(document.activeElement)) {
        modal.querySelector<HTMLButtonElement>("header button")?.focus({ preventScroll: true })
      }
    }
  }, [panel])

  function backToAtlas() {
    returningToAtlas.current = true
    open("atlas")
  }

  function close(travel?: Stop) {
    if (panel === "talk") setMet(true)
    clearDestination()
    dialog.current?.close()
    if (document.activeElement === document.body) mapButton.current?.focus({ preventScroll: true })
    setView(null)
    setPanel(null)
    engine.current?.pause(false)
    if (travel) engine.current?.visit(travel)
  }

  function steer(event: PointerEvent<HTMLDivElement>) {
    const control = event.currentTarget
    if (stickPointer.current !== event.pointerId || !control.hasPointerCapture(event.pointerId)) return
    const rect = control.getBoundingClientRect()
    const horizontal = event.clientX - rect.left - rect.width / 2
    const vertical = event.clientY - rect.top - rect.height / 2
    const distance = Math.hypot(horizontal, vertical)
    const reach = rect.width * .28
    const strength = Math.min(1, Math.max(0, (distance - 4) / (reach - 4)))
    const vector = { x: horizontal * strength / (distance || 1), y: vertical * strength / (distance || 1) }
    control.style.setProperty("--horizontal", vector.x * reach + "px")
    control.style.setProperty("--vertical", vector.y * reach + "px")
    engine.current?.steer(vector)
  }

  return <main className={styles.world} data-district={district} data-compass={discoveries.length === buildings.length} data-still={still} aria-label={es ? "Puerto interactivo" : "Interactive harbor"}>
    <div ref={surface} className={styles.surface} aria-hidden="true" />
    {district !== "vault" && <Weather mode={weather} still={still} />}
    <header className={styles.header}>
      <div className={styles.title}>
        <Link className={styles.exit} href="/" prefetch={false} title={es ? "Portafolio" : "Portfolio"} aria-label={es ? "Portafolio" : "Portfolio"}>
          <ArrowLeft size={20} aria-hidden />
        </Link>
        <div aria-live="polite" aria-atomic="true">
          <p>Cartagena · CO</p>
          <h1 key={district}>{port && nearby === "agency" ? "La Bodeguita" : names[district]}</h1>
        </div>
      </div>
      <nav className={styles.tools} aria-label={es ? "Exploración" : "Exploration"}>
        <button type="button" ref={mapButton} aria-label={atlas} title={atlas + " (M)"} aria-keyshortcuts="M"
          disabled={!ready} onClick={() => open("atlas")}>{discoveries.length === buildings.length ? <Compass aria-hidden /> : <Map aria-hidden />}<span>{es ? "Mapa" : "Map"}</span></button>
        <button type="button" ref={journalButton} aria-label={missions} title={missions + " (J)"} aria-keyshortcuts="J"
          disabled={!ready} onClick={() => open("journal")}><BookOpen aria-hidden /><span>{missions}</span></button>
        <button type="button" aria-label={help} title={help} disabled={!ready} onClick={() => open("help")}><Settings2 aria-hidden /><span>{settings}</span></button>
      </nav>
    </header>
    {(Object.keys(pins) as Stop[]).map(stop => (
      <button type="button" key={stop} ref={element => { if (element) markers.current[stop] = element }}
        className={styles.pin} data-objective={(!finished && !guiding && stop === mission) || guiding === stop || undefined} data-stop={stop} data-neighbor={stop === "neighbor" || undefined} data-gate={stop === "gate" || undefined}
        title={labels[stop]} aria-label={labels[stop]} hidden={!ready || !(stop in districts[district].stops)}
        onClick={() => engine.current?.visit(stop)}>
        {stop === "neighbor" || stop === "talk" ? <MessageCircle size={stop === "neighbor" ? 20 : 16} aria-hidden /> :
          stop === "gate" ? <Compass size={16} aria-hidden /> : <DoorOpen size={16} aria-hidden />}
        {stop !== "neighbor" && pins[stop]}
      </button>
    ))}

    {!ready ? <div className={styles.loading} role="status">
      {status === "loading" ? (es ? "Llegando a la bahía…" : "Arriving at the bay…") :
        <button type="button" onClick={() => location.reload()}>{es ? "Error al cargar · Reintentar" : "Load failed · Retry"}</button>}
    </div> : <>
      <div ref={joystick} className={styles.joystick} aria-hidden="true"
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0 || stickPointer.current !== null) return
          stickPointer.current = event.pointerId
          event.currentTarget.setPointerCapture(event.pointerId)
          steer(event)
        }}
        onPointerMove={steer}
        onPointerUp={event => { if (event.pointerId === stickPointer.current) releaseStick() }}
        onPointerCancel={event => { if (event.pointerId === stickPointer.current) releaseStick() }}
        onLostPointerCapture={event => { if (event.pointerId === stickPointer.current) releaseStick() }}><span /></div>
      <div className={styles.hud}>
        <p className={styles.keys}>{!guiding && <><kbd>WASD</kbd> {es ? "Caminar" : "Walk"} <kbd>Shift</kbd> {es ? "Correr" : "Run"}</>}</p>
        {guiding ? <button type="button" className={styles.action} data-guiding={guiding} onClick={() => engine.current?.cancelRoute()}>
          <Compass aria-hidden />
          <span aria-live="polite">
            <small>{guiding === "ground" ? (es ? "Caminando" : "Walking") : pins[guiding]}</small>
            {es ? "Cancelar ruta" : "Cancel route"}
          </span>
          <X size={18} aria-hidden />
        </button> : <button type="button" className={styles.action} onClick={() => finished ? open("journal") : engine.current?.visit(mission)}>
          {finished ? <Check /> : mission === "gate" ? <Compass /> : mission === "talk" ? <MessageCircle /> : <DoorOpen />}
          <span aria-live="polite">
            <small>{progress} · {finished ? (es ? "Postal obtenida" : "Postcard earned") : objective?.title ?? missions}</small>
            {finished ? missions : labels[mission]}
          </span>
          <ChevronRight size={18} />
        </button>}
        <p className={styles.keys} aria-live="polite">{!guiding && nearby && <><kbd>E</kbd>{labels[nearby]}</>}</p>
      </div>
    </>}

    {panel && <dialog ref={dialog} className={styles.modal} data-panel={panel} aria-labelledby="port-panel-title"
      onCancel={event => { event.preventDefault(); if (panel === "chapters") backToAtlas(); else close() }}>
      <div className={styles.frame}>
        <header>
          {panel === "talk" && <span className={styles.portrait} />}
          <div><small>{headings[panel][0]}</small>
            <h2 id="port-panel-title">{headings[panel][1]}</h2>
          </div>
          <button type="button" aria-label={back} title={back} onClick={() => close()}><X size={20} /></button>
        </header>
        {panel === "camera" && <TravelCamera canvas={view} district={district} night={night} weather={weather} />}
        {panel === "arrival" && <Arrival onFinish={() => close()} />}
        {(panel === "agency" || panel === "residence" || panel === "projection") &&
          <Room key={panel} place={panel} found={discoveries.includes(panel)} onFind={() => {
            if (discoveries.includes(panel)) return
            setDiscoveries(previous => previous.includes(panel) ? previous : [...previous, panel])
            play("success")
          }} />}
        {panel === "atlas" && <>
          <Atlas district={district} night={night} onVisit={next => {
            close()
            engine.current?.travelTo(next)
          }} />
          <button type="button" data-guide className={styles.guideLink} onClick={() => open("chapters")}>
            <BookOpen aria-hidden size={22} />
            <span><strong>{es ? "Capítulos del portafolio" : "Portfolio chapters"}</strong>
              {es ? "Retos" : "Challenges"} {chapters.length}/{CHAPTERS.length} · {es ? "Táctica" : "Tactics"} {tactics.length}/7
            </span>
            <ChevronRight aria-hidden size={18} />
          </button>
          <Extras name="weather" title={es ? "Clima" : "Weather"}>
            <fieldset className={styles.weather}>
              <legend>{es ? "Clima al aire libre" : "Outdoor weather"}</legend>
              {(["clear", "sunset", "rain"] as const).map(mode =>
                <button type="button" key={mode} data-weather={mode} aria-pressed={weather === mode}
                  onClick={() => {
                    if (mode === "sunset" && night) {
                      engine.current?.setNight(false)
                      setNight(false)
                    }
                    setWeather(mode)
                  }}>
                  {mode === "clear" ? (es ? "Despejado" : "Clear") : mode === "sunset" ? (es ? "Atardecer" : "Sunset") : (es ? "Lluvia" : "Rain")}
                </button>
              )}
            </fieldset>
          </Extras>
          <Extras name="legends" title={(es ? "Leyendas" : "Legends") + " · " + legends.length + "/4"}>
            <Legends district={district} found={legends} onFind={() => {
              setLegends(previous => previous.includes(district) ? previous : [...previous, district])
              play("success")
            }} />
          </Extras>
        </>}
        {panel === "chapters" && <ChapterGuide
          current={district}
          seals={chapters} save={setChapters} tactics={tactics} saveTactics={setTactics}
          night={night} onBack={backToAtlas} onVisit={next => {
            close()
            engine.current?.travelTo(next)
          }} />}
        {panel === "finale" && finished && <Finale won={beacon} onWin={() => {
          setBeacon(true)
          play("success")
        }} />}
        {panel === "neighbor" && hasNeighbor && <Neighbor weather={weather} district={district} night={night} onTravel={close} onAnswer={() => play(port ? "talk" : "guitar")} />}
        {panel === "talk" && <>
          <p>{boarded ? (es ? "¡Todo listo, viajero! Desde La Bodeguita dejamos atrás las murallas y ponemos rumbo a las Islas del Rosario." : "All aboard! From La Bodeguita we’ll leave the city walls behind and head for the Rosario Islands.") :
            (es ? "¡Ajá, viajero! ¿Pa’ Isla Grande? La lancha sale de La Bodeguita a las ocho. Pásate por la agencia del toldo turquesa y prueba cómo reservar con Reserday." : "Heading to Isla Grande? The boat leaves La Bodeguita at eight. Stop by the agency under the turquoise awning to try booking with Reserday.")}</p>
          <button type="button" className={styles.primary} onClick={() => close(boarded ? "gate" : "agency")}>{boarded ? labels.gate : (es ? "Caminar a la agencia" : "Walk to the agency")} <ChevronRight size={17} /></button>
        </>}
        {panel === "journal" && <>
          <div className={styles.progress}>
            <strong>{es ? "Sellos" : "Stamps"} · {progress}</strong>
            <span aria-hidden>{entries.map(entry => <i key={entry.stop} data-done={entry.done} />)}</span>
          </div>
          {finished && <button type="button" className={styles.primary} data-finale onClick={() => open("finale")}>
            {beacon ? (es ? "Faro encendido · Conocer a Steven" : "Beacon lit · Meet Steven") : (es ? "Misión final · Encender el faro" : "Final mission · Light the beacon")}
          </button>}
          {!finished && <p className={styles.guide}>{es ? "Elige una misión para caminar hasta ella." : "Choose a mission to walk there."}</p>}
          <div className={styles.entries}>
            {missionList.map(entry => <button key={entry.stop} data-mission={entry.stop} aria-current={entry === nextMission ? "step" : undefined} type="button" data-earned={entry.done} onClick={() => close(entry.stop)}>
              <Stamp place={entry.stop} />
              <span>
                {entry === nextMission && <small>{es ? "Siguiente misión" : "Next mission"}</small>}
                <strong>{entry.title}</strong>
                {entry.name} · {entry.stop === "agency" ? names.pegasos : entry.stop in districts.getsemani.stops ? names.getsemani : entry.stop === "cartography" ? names.sanfelipe : names.vault}
              </span>
              {entry.done ? <Check aria-label={es ? "Completada" : "Completed"} role="img" /> : <ChevronRight aria-hidden />}
            </button>)}
          </div>
          <Extras name="photos" title={es ? "Cámara y postales" : "Camera and postcards"}>
            <button type="button" className={styles.cameraLink} aria-keyshortcuts="C" data-camera onClick={() => open("camera")}>
              <Camera size={20} aria-hidden />
              {es ? "Fotografiar la escena" : "Photograph the scene"}
              <ChevronRight size={16} aria-hidden />
            </button>
            {hasPostcard && <div className={styles.postcard} data-complete={finished && !bay}>
              <small>{finished && !bay ? (es ? "San Felipe · Siete sellos" : "San Felipe · Seven stamps") : (es ? "Postal de Cartagena" : "Cartagena postcard")}</small>
              {es ? "Gracias por recorrer mi ciudad." : "Thanks for exploring my city."}
              <span>Steven Patiño</span>
            </div>}
            {hasPostcard && <PostcardDownload castle={finished && !bay} />}
            {finished && <button type="button" className={styles.local} onClick={() => setBay(!bay)}>
              {bay ? (es ? "Ver San Felipe" : "View San Felipe") : (es ? "Ver la bahía" : "View the bay")}
            </button>}
            {!finished && <p className={styles.guide}>{hasPostcard
              ? (es ? "Reúne los siete sellos para descubrir el faro y la postal del castillo." : "Earn all seven stamps to unlock the lighthouse and castle postcard.")
              : (es ? "Completa Los Pegasos y Getsemaní para conseguir la postal de la bahía." : "Complete Los Pegasos and Getsemaní to earn the bay postcard.")}</p>}
          </Extras>
          <Honors discoveries={discoveries} completed={completed} legends={legends.length} beacon={beacon} visit={close} />
          <Extras name="explore" title={es ? "Explorar Cartagena" : "Explore Cartagena"}>
            <div className={styles.entries}>
              <button type="button" className={styles.atlasLink} onClick={() => open("atlas")}>
                <Map size={32} aria-hidden />
                <span>
                  <strong>{es ? "Mapa de Cartagena" : "Map of Cartagena"}</strong>
                  {es ? "Clima y leyendas" : "Weather and legends"} · {legends.length}/4
                </span>
                <ChevronRight aria-hidden />
              </button>
            </div>
            {hasNeighbor && <button type="button" className={styles.local} onClick={() => close("neighbor")}>
              <MessageCircle aria-hidden size={18} /> {labels.neighbor} · {port ? "Los Pegasos" : "Getsemaní"}
            </button>}
          </Extras>
          <Extras name="portfolio" title={es ? "Portafolio y contacto" : "Portfolio and contact"}>
            <footer className={styles.journalLinks}>
              <Link className={styles.local} href="/cv?modo=resumen" prefetch={false}>
                {es ? "Para reclutadores" : "For recruiters"} <ChevronRight size={16} aria-hidden />
              </Link>
              <Link className={styles.local} href="/cv" prefetch={false}>
                {es ? "Proyectos y CV" : "Projects and résumé"} <ChevronRight size={16} aria-hidden />
              </Link>
              <Link className={styles.local} href="/#contact" prefetch={false}>
                {es ? "Contactar a Steven" : "Contact Steven"} <ChevronRight size={16} aria-hidden />
              </Link>
            </footer>
          </Extras>
        </>}
        {panel === "help" && <>
          <div className={styles.settings}>
            <button type="button" onClick={toggleLanguage} aria-label={es ? "Idioma · English" : "Language · Español"}>
              <Languages />{es ? "Idioma" : "Language"}<strong>{es ? "English" : "Español"}</strong>
            </button>
            <button type="button" aria-pressed={enabled} onClick={toggle}>
              {enabled ? <Volume2 /> : <VolumeX />}{sound}<span />
            </button>
            <button type="button" aria-pressed={night} onClick={() => {
              if (weather === "sunset") setWeather("clear")
              engine.current?.setNight(!night)
              setNight(!night)
            }}>{night ? <Moon /> : <Sun />}{nightLabel}<span /></button>
            <button type="button" aria-pressed={still} onClick={() => { engine.current?.setStill(!still); setStill(!still) }}>
              <Pause />{es ? "Pausar animaciones ambientales" : "Pause ambient animations"}<span />
            </button>
          </div>
          <Extras name="controls" title={es ? "Cómo explorar y atajos" : "How to explore and shortcuts"}>
            <p className={styles.guide}>{es ? "Toca un destino o arrastra el control para caminar. El mapa permite viajar, cambiar el clima y descubrir leyendas." : "Tap a destination or drag the joystick to walk. Use the map to travel, change the weather and discover legends."}</p>
            <p className={styles.guide}>{es ? "Flechas o WASD para caminar, Shift para correr y E para interactuar. M abre el mapa, J las misiones, C la cámara y Esc cancela el recorrido." : "Use arrows or WASD to walk, Shift to run and E to interact. M opens the map, J missions, C the camera and Esc cancels a route."}</p>
            <button type="button" className={styles.local} onClick={() => open("arrival")}>
              {es ? "Ver la llegada en barco" : "Watch the arrival by boat"}
            </button>
          </Extras>
          <Extras name="routes" title={(es ? "Destinos en " : "Places in ") + names[district]}>
            <div className={styles.routes}>
              {hasNeighbor && <button type="button" className={styles.primary} onClick={() => close("neighbor")}>{labels.neighbor}</button>}
              {port && <button type="button" className={styles.primary} onClick={() => close("talk")}>{captain}</button>}
              {localEntries.map(entry => <button key={entry.stop} type="button" className={styles.primary} onClick={() => close(entry.stop)}>{entry.done && <Check size={17} aria-hidden />}{labels[entry.stop]}</button>)}
              {district === "sanfelipe" && <button type="button" className={styles.primary} onClick={() => close("archive")}>{labels.archive}</button>}
              <button type="button" className={styles.primary} onClick={() => close("gate")}>{labels.gate}</button>
            </div>
          </Extras>
        </>}
        {panel === "cartography" && <Cartography onComplete={() => earn("cartography")} />}
        {(panel === "calendar" || panel === "clinic" || panel === "privacy") && <Archive project={panel} onComplete={() => earn(panel)} />}
        {panel === "projection" && <Projection onComplete={() => { setProjected(true); play("success") }} />}
        {panel === "agency" && <Booking onComplete={() => { setBoarded(true); play("success") }} />}
        {panel === "residence" && <Residence onComplete={() => { setRepaired(true); play("success") }} />}
        {currentMission && <>
          {currentMission.done && <button type="button" className={styles.continue} data-next={nextMission?.stop ?? "journal"}
            onClick={() => nextMission ? close(nextMission.stop) : open("journal")}>
            <Stamp place={currentMission.stop} />
            <span><small>{progress} · {es ? "Sello obtenido" : "Stamp earned"}</small>
              {nextMission ? (es ? "Seguir a " : "Continue to ") + nextMission.name : (es ? "Abrir diario y recompensas" : "Open journal and rewards")}
            </span>
            <ChevronRight aria-hidden size={18} />
          </button>}
          <ProjectDossier mission={currentMission.stop} />
          <MissionLink mission={currentMission.stop} es={es} />
        </>}
      </div>
    </dialog>}
  </main>
}
