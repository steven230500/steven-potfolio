"use client"

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react"
import Link from "next/link"
import { ArrowLeft, BookOpen, Check, ChevronRight, CircleHelp, Compass, DoorOpen, MessageCircle, Moon, Sun, Volume2, VolumeX, X } from "lucide-react"
import { useHarborAudio } from "@/hooks/use-harbor-audio"
import { useLanguage } from "@/lib/language-context"
import type { mountHarbor } from "@/lib/harbor/game"
import { districts, exits, type District, type Stop } from "@/lib/harbor/plaza"
import { restore, saveKey, type FortMission } from "@/lib/harbor/progress"
import { Archive } from "./archive"
import { Cartography } from "./cartography"
import { Neighbor } from "./neighbor"
import { Booking } from "./booking"
import { Residence } from "./residence"
import { Projection } from "./projection"
import { Stamp } from "./stamp"
import styles from "./harbor.module.css"

type Panel = Exclude<Stop, "gate" | "archive"> | "help" | "journal"
type Engine = ReturnType<typeof mountHarbor>
const destinations = {
  agency: "reserday", residence: "ihabitar", projection: "introduce",
  cartography: "what-to-do-cartagena", calendar: "casa-vida", clinic: "reformar-ips", privacy: "grupo-la-fe",
}
type Mission = keyof typeof destinations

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

export function Harbor() {
  const { language, toggleLanguage } = useLanguage()
  const es = language === "es"
  const { enabled, toggle, play } = useHarborAudio()
  const surface = useRef<HTMLDivElement>(null)
  const markers = useRef({} as Record<Stop, HTMLElement>)
  const engine = useRef<Engine | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading")
  const [panel, setPanel] = useState<Panel | null>(null)
  const [nearby, setNearby] = useState<Stop | null>(null)
  const [met, setMet] = useState(false)
  const [boarded, setBoarded] = useState(false)
  const [repaired, setRepaired] = useState(false)
  const [projected, setProjected] = useState(false)
  const [bay, setBay] = useState(false)
  const [seals, setSeals] = useState<FortMission[]>([])
  const [still, setStill] = useState(false)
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
  const journal = es ? "Diario de viaje" : "Travel journal"
  const progress = `${completed}/${entries.length}`
  const sound = es ? "Sonido ambiental" : "Ambient sound"
  const help = es ? "Cómo explorar" : "How to explore"
  const captain = es ? "Hablar con Tomás" : "Talk to Tomás"
  const enter = es ? "Entrar a Reserday" : "Enter Reserday"
  const back = !hasNeighbor ? (es ? "Volver a " : "Back to ") + names[district] : port ? (es ? "Volver al puerto" : "Back to the harbor") : (es ? "Volver a la plaza" : "Back to the plaza")
  const other = names[exits[district]]
  const neighborName = port ? "Rosa" : "Nico"
  const nightLabel = es ? "Modo nocturno" : "Night mode"
  const headings: Record<Panel, [string, string]> = {
    cartography: [es ? "San Felipe · Cartografía" : "San Felipe · Cartography", "What to do Cartagena"],
    calendar: [names.vault, "Casa Vida"],
    clinic: [names.vault, "Reformar IPS"],
    privacy: [names.vault, "Grupo La Fe"],
    neighbor: [port ? (es ? "Vendedora de frutas" : "Fruit vendor") : (es ? "Músico de Getsemaní" : "Getsemaní musician"), neighborName],
    talk: [es ? "Capitán del puerto" : "Harbor master", "Tomás"],
    help: ["Cartagena", help],
    journal: ["Cartagena", journal],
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

  const open = useCallback((next: Panel) => {
    engine.current?.pause(true)
    if (next !== "help" && next !== "journal") play(next === "talk" || next === "neighbor" ? "talk" : "door")
    setPanel(next)
  }, [play])

  useEffect(() => {
    let active = true
    import("@/lib/harbor/game").then(({ mountHarbor }) => {
      if (!active || !surface.current) return
      const saved = restore()
      const slug = new URLSearchParams(location.search).get("mision")
      const mission = (Object.keys(destinations) as Mission[]).find(key => destinations[key] === slug)
      const initial = mission
        ? (Object.keys(districts) as District[]).find(key => mission in districts[key].stops)
        : saved?.district
      setDistrict(initial ?? "pegasos")
      if (saved) {
        setSeals(saved.seals)
        setStill(saved.still)
        setNight(saved.night)
        setMet(saved.met)
        setBoarded(saved.boarded)
        setRepaired(saved.repaired)
        setProjected(saved.projected)
      }
      engine.current = mountHarbor(surface.current, {
        still: saved?.still ?? false,
        night: saved?.night ?? false,
        initial: initial ?? "pegasos",
        travel: next => { setDistrict(next); play("door") },
        ready: () => {
          setStatus("ready")
          if (mission) engine.current?.visit(mission)
        },
        failed: () => setStatus("failed"),
        nearby: setNearby,
        markers: markers.current,
        step: () => play("step"),
        arrive: open,
      })
    }).catch(() => { if (active) setStatus("failed") })
    return () => {
      active = false
      engine.current?.destroy()
      engine.current = null
    }
  }, [play, open])

  useEffect(() => {
    if (!ready) return
    try { localStorage.setItem(saveKey, JSON.stringify({ district, seals, met, boarded, repaired, projected, night, still })) } catch {}
  }, [ready, district, seals, met, boarded, repaired, projected, night, still])

  useEffect(() => {
    if (panel) dialog.current?.showModal()
  }, [panel])

  function close(travel?: Stop) {
    if (panel === "talk") setMet(true)
    dialog.current?.close()
    setPanel(null)
    engine.current?.pause(false)
    if (travel) engine.current?.visit(travel)
  }

  function steer(event: PointerEvent<HTMLDivElement>) {
    const control = event.currentTarget
    if (!control.hasPointerCapture(event.pointerId)) return
    const rect = control.getBoundingClientRect()
    const horizontal = event.clientX - rect.left - rect.width / 2
    const vertical = event.clientY - rect.top - rect.height / 2
    const radius = Math.max(rect.width * .3, Math.hypot(horizontal, vertical))
    const vector = { x: horizontal / radius, y: vertical / radius }
    control.style.setProperty("--horizontal", vector.x * 30 + "px")
    control.style.setProperty("--vertical", vector.y * 30 + "px")
    engine.current?.steer(vector)
  }

  return <main className={styles.world} data-district={district} aria-label={es ? "Puerto interactivo" : "Interactive harbor"}>
    <div ref={surface} className={styles.surface} aria-hidden="true" />
    <header className={styles.header}>
      <div className={styles.title}>
        <Compass aria-hidden size={38} strokeWidth={1.25} />
        <div>
          <p>Cartagena · CO</p>
          <h1 aria-live="polite">{port && nearby === "agency" ? "La Bodeguita" : names[district]}</h1>
        </div>
      </div>
      <div className={styles.tools}>
        <button type="button" aria-label={sound} title={sound} aria-pressed={enabled} onClick={toggle}>
          {enabled ? <Volume2 /> : <VolumeX />}
        </button>
        <button type="button" aria-label={es ? "EN · Read in English" : "ES · Leer en español"} onClick={toggleLanguage}>{es ? "EN" : "ES"}</button>
        <button type="button" aria-label={journal} title={journal} disabled={!ready} onClick={() => open("journal")}><BookOpen /></button>
        <button type="button" aria-label={help} title={help} disabled={!ready} onClick={() => open("help")}><CircleHelp /></button>
      </div>
    </header>
    <div className={styles.shortcuts}>
      <Link className={styles.exit} href="/" prefetch={false} aria-label={es ? "Portafolio" : "Portfolio"}><ArrowLeft size={16} /><span>{es ? "Portafolio" : "Portfolio"}</span></Link>
      <button type="button" className={styles.light} aria-label={nightLabel} title={nightLabel} aria-pressed={night} disabled={!ready}
        onClick={() => { engine.current?.setNight(!night); setNight(!night) }}>
        {night ? <Sun size={19} /> : <Moon size={19} />}
      </button>
    </div>
    {(Object.keys(pins) as Stop[]).map(stop => (
      <button type="button" key={stop} ref={element => { if (element) markers.current[stop] = element }}
        className={styles.pin} data-stop={stop} data-neighbor={stop === "neighbor" || undefined} data-gate={stop === "gate" || undefined}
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
      <div className={styles.joystick} aria-hidden="true"
        onPointerDown={event => {
          if (!event.isPrimary) return
          event.currentTarget.setPointerCapture(event.pointerId)
          steer(event)
        }}
        onPointerMove={steer}
        onLostPointerCapture={event => {
          event.currentTarget.style.removeProperty("--horizontal")
          event.currentTarget.style.removeProperty("--vertical")
          engine.current?.steer({ x: 0, y: 0 })
        }}><span /></div>
      <div className={styles.hud}>
        <p className={styles.keys}><kbd>WASD</kbd> {es ? "Caminar" : "Walk"} <kbd>Shift</kbd> {es ? "Correr" : "Run"}</p>
        <button type="button" className={styles.action} onClick={() => finished ? open("journal") : engine.current?.visit(mission)}>
          {finished ? <Check /> : mission === "gate" ? <Compass /> : mission === "talk" ? <MessageCircle /> : <DoorOpen />}
          <span aria-live="polite">
            <small>{progress} · {finished ? (es ? "Postal obtenida" : "Postcard earned") : objective?.title ?? (es ? "Misiones" : "Missions")}</small>
            {finished ? journal : labels[mission]}
          </span>
          <ChevronRight size={18} />
        </button>
        <p className={styles.keys} aria-live="polite">{nearby ? <><kbd>E</kbd>{labels[nearby]}</> : (es ? "Haz clic para caminar" : "Click to walk")}</p>
      </div>
    </>}

    {panel && <dialog ref={dialog} className={styles.modal} data-panel={panel} aria-labelledby="port-panel-title"
      onCancel={event => { event.preventDefault(); close() }}>
      <div className={styles.frame}>
        <header>
          {panel === "talk" && <span className={styles.portrait} />}
          <div><small>{headings[panel][0]}</small>
            <h2 id="port-panel-title">{headings[panel][1]}</h2>
          </div>
          <button type="button" aria-label={back} title={back} onClick={() => close()}><X size={20} /></button>
        </header>
        {panel === "neighbor" && hasNeighbor && <Neighbor district={district} night={night} onTravel={close} onAnswer={() => play(port ? "talk" : "guitar")} />}
        {panel === "talk" && <>
          <p>{boarded ? (es ? "¡Todo listo, viajero! Desde La Bodeguita dejamos atrás las murallas y ponemos rumbo a las Islas del Rosario." : "All aboard! From La Bodeguita we’ll leave the city walls behind and head for the Rosario Islands.") :
            (es ? "¡Ajá, viajero! ¿Pa’ Isla Grande? La lancha sale de La Bodeguita a las ocho. Pásate por la agencia del toldo turquesa y prueba cómo reservar con Reserday." : "Heading to Isla Grande? The boat leaves La Bodeguita at eight. Stop by the agency under the turquoise awning to try booking with Reserday.")}</p>
          <button type="button" className={styles.primary} onClick={() => close(boarded ? "gate" : "agency")}>{boarded ? labels.gate : (es ? "Caminar a la agencia" : "Walk to the agency")} <ChevronRight size={17} /></button>
        </>}
        {panel === "journal" && <>
          {hasPostcard && <div className={styles.postcard} data-complete={finished && !bay}>
            <small>{finished && !bay ? (es ? "San Felipe · Siete sellos" : "San Felipe · Seven stamps") : (es ? "Postal de Cartagena" : "Cartagena postcard")}</small>
            {es ? "Gracias por recorrer mi ciudad." : "Thanks for exploring my city."}
            <span>Steven Patiño</span>
          </div>}
          {finished && <button type="button" className={styles.local} onClick={() => setBay(!bay)}>
            {bay ? (es ? "Ver San Felipe" : "View San Felipe") : (es ? "Ver la bahía" : "View the bay")}
          </button>}
          <p>{progress} · {finished ? (es ? "Colección completa" : "Collection complete") : (es ? "Elige un destino para caminar hasta allí." : "Choose a destination to walk there.")}</p>
          <div className={styles.entries}>
            {entries.map(entry => <button key={entry.stop} data-mission={entry.stop} type="button" data-earned={entry.done} onClick={() => close(entry.stop)}>
              <Stamp place={entry.stop} />
              <span>
                <strong>{entry.title}</strong>
                {entry.name} · {entry.stop === "agency" ? names.pegasos : entry.stop in districts.getsemani.stops ? names.getsemani : names.sanfelipe}
              </span>
              {entry.done ? <Check aria-label={es ? "Completada" : "Completed"} role="img" /> : <ChevronRight aria-hidden />}
            </button>)}
          </div>
          {hasNeighbor && <button type="button" className={styles.local} onClick={() => close("neighbor")}>
            <MessageCircle aria-hidden size={18} /> {labels.neighbor} · {port ? "Los Pegasos" : "Getsemaní"}
          </button>}
          <p>{es ? "Los tres primeros sellos revelan la bahía. Reúne los siete para descubrir una segunda postal." : "The first three stamps reveal the bay. Collect all seven for a second postcard."}</p>
        </>}
        {panel === "help" && <>
          <p>{es ? "Soy Steven Patiño. Reserva un pasadía en Los Pegasos o visita Getsemaní para reparar una fuga y proyectar en La Trinidad. Explora San Felipe y baja al archivo para encontrar cuatro misiones más." : "I’m Steven Patiño. Book a day trip at Los Pegasos or visit Getsemaní to fix a leak and run a projection at La Trinidad. Explore San Felipe and enter the archive for four more missions."}</p>
          <p>{es ? "Toca la luna para ver Cartagena de noche. Rosa y Nico tienen otras historias al caer el sol." : "Tap the moon for a night view of Cartagena. Rosa and Nico have different stories after sunset."}</p>
          <div className={styles.routes}>
            {hasNeighbor && <button type="button" className={styles.primary} onClick={() => close("neighbor")}>{labels.neighbor}</button>}
            {port && <button type="button" className={styles.primary} onClick={() => close("talk")}>{captain}</button>}
            {localEntries.map(entry => <button key={entry.stop} type="button" className={styles.primary} onClick={() => close(entry.stop)}>{entry.done && <Check size={17} aria-hidden />}{labels[entry.stop]}</button>)}
            {district === "sanfelipe" && <button type="button" className={styles.primary} onClick={() => close("archive")}>{labels.archive}</button>}
            <button type="button" className={styles.primary} onClick={() => close("gate")}>{labels.gate}</button>
          </div>
          <button type="button" className={styles.local} aria-pressed={still}
            onClick={() => { engine.current?.setStill(!still); setStill(!still) }}>
            {still && <Check size={17} aria-hidden />}
            {es ? "Pausar animaciones ambientales" : "Pause ambient animations"}
          </button>
          <p>{es ? "Camina con las flechas o WASD. Mantén Shift para correr. En móvil, arrastra el control circular. También puedes tocar el suelo o un destino para caminar hasta allí." : "Use the arrows or WASD to walk. Hold Shift to run. Drag the circular control on mobile, or tap the ground or a destination to walk there."}</p>
          <p>{es ? "Pulsa E o Enter junto a un destino. Esc detiene la marcha o cierra esta ventana." : "Press E or Enter near a destination. Esc stops walking or closes this window."}</p>
        </>}
        {panel === "cartography" && <Cartography onComplete={() => earn("cartography")} />}
        {(panel === "calendar" || panel === "clinic" || panel === "privacy") && <Archive project={panel} onComplete={() => earn(panel)} />}
        {panel === "projection" && <Projection onComplete={() => { setProjected(true); play("success") }} />}
        {panel === "agency" && <Booking onComplete={() => { setBoarded(true); play("success") }} />}
        {panel === "residence" && <Residence onComplete={() => { setRepaired(true); play("success") }} />}
        {Object.hasOwn(destinations, panel) && <MissionLink mission={panel as Mission} es={es} />}
        {panel === "journal" && <Link className={styles.local} href="/#contact" prefetch={false}>
          {es ? "Contactar a Steven" : "Contact Steven"} <ChevronRight size={16} aria-hidden />
        </Link>}
      </div>
    </dialog>}
  </main>
}
