import { CANVAS, Game, Scale, Scene } from "phaser"
import { createNavigation, type Point } from "./navigation"
import type { WeatherMode } from "./progress"
import { spriteSheet } from "./sprites"
import { nightTexture } from "./lighting"
import { localSheet } from "./locals"
import { vaultTexture } from "./vault"
import { captain, districts, exits, neighbors, promenades, type District, type Stop } from "./plaza"

type Events = {
  showPanel: (panel: "atlas" | "journal" | "camera") => void
  guiding: (target: Stop | "ground" | null) => void
  ready: () => void
  failed: () => void
  arrive: (stop: Exclude<Stop, "gate" | "archive">) => void
  travel: (district: District) => void
  initial: District
  weather: WeatherMode
  night: boolean
  still: boolean
  nearby: (stop: Stop | null) => void
  step: () => void
  markers: Record<Stop, HTMLElement>
}

// Each pose uses the resting frame of a direction in the existing sprite sheet.
const routines = {
  clear:  { speed: .066, vendor: [0, 6, 0, 0], musician: [0, 0, 3, 0], captain: [3, 0, 6, 0] },
  sunset: { speed: .044, vendor: [0, 0, 3, 0], musician: [6, 0, 0, 6], captain: [0, 0, 3, 3] },
  night:  { speed: .052, vendor: [6, 6, 0, 0], musician: [3, 0, 6, 0], captain: [6, 9, 9, 6] },
  rain:   { speed: .098, vendor: [6, 0, 6, 6], musician: [3, 3, 0, 3], captain: [9, 9, 3, 9] },
} as const
const steps = [0, 1, 0, 2]

const width = 1800
const height = 1200
const distance = (first: Point, second: Point) => Math.hypot(first.x - second.x, first.y - second.y)
const clamp = (value: number, max: number) => Math.max(0, Math.min(value, max))
const directions: Record<string, Point> = {
  w: { x: 0, y: -1 }, s: { x: 0, y: 1 }, a: { x: -1, y: 0 }, d: { x: 1, y: 0 },
  arrowup: { x: 0, y: -1 }, arrowdown: { x: 0, y: 1 }, arrowleft: { x: -1, y: 0 }, arrowright: { x: 1, y: 0 },
}

export function mountHarbor(parent: HTMLElement, events: Events) {
  const footprint = ({ x, y }: Point) => [
    { x: x - 24, y }, { x, y: y - 13 }, { x: x + 24, y }, { x, y: y + 13 },
  ]
  const routes = {
    vault: createNavigation(districts.vault.boundary),
    sanfelipe: createNavigation(districts.sanfelipe.boundary),
    pegasos: createNavigation(districts.pegasos.boundary, [footprint(captain), footprint(neighbors.pegasos)]),
    getsemani: createNavigation(districts.getsemani.boundary, [footprint(neighbors.getsemani)]),
  }
  function neighbor() {
    return district === "pegasos" || district === "getsemani" ? neighbors[district] : null
  }

  const held = new Set<string>()
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
  let stick = { x: 0, y: 0 }
  let district = events.initial
  let night = events.night
  let weather = events.weather
  let still = events.still
  let position = districts[district].start
  let stops: Partial<Record<Stop, Point>> = districts[district].stops
  let path: Point[] = []
  let destination: Stop | null = null
  let onward: Stop | null = null
  let nearby: Stop | null = null
  let paused = false
  let loaded = false
  let disposed = false

  // Publish the final destination once per frame, including across connecting legs.
  let reported: Stop | "ground" | null = null
  function reportRoute() {
    const next = onward ?? destination ?? (path.length ? "ground" : null)
    if (next === reported) return
    reported = next
    events.guiding(next)
  }

  function clearRoute() {
    path = []
    destination = null
    onward = null
  }

  function clearInputs() {
    held.clear()
    stick = { x: 0, y: 0 }
  }

  function stop() {
    clearInputs()
    clearRoute()
  }

  function walk(target: Point, action: Stop | null) {
    if (!loaded || paused) return
    stop()
    path = routes[district].route(position, target)
    destination = action
  }

  function visit(action: Stop) {
    const target = stops[action]
    if (target) walk(target, action)
    else if (loaded && !paused && stops.gate) {
      if (stops.archive && action in districts.vault.stops) walk(stops.archive, "archive")
      else walk(stops.gate, "gate")
      onward = action
    }
  }

  function keyName(event: KeyboardEvent) {
    return event.code.startsWith("Key") ? event.code.slice(3).toLowerCase() : event.key.toLowerCase()
  }

  function press(event: KeyboardEvent) {
    if (event.key === "Meta") held.clear()
    if (paused || !loaded || event.altKey || event.metaKey || event.ctrlKey || event.isComposing) return
    const key = keyName(event)
    if (Object.hasOwn(directions, key) || key === "shift") {
      event.preventDefault()
      held.add(key)
    } else if ((key === "m" || key === "j" || key === "c") && !event.repeat && !event.shiftKey) {
      event.preventDefault()
      events.showPanel(key === "m" ? "atlas" : key === "j" ? "journal" : "camera")
    } else if (key === "escape" && (destination || path.length)) {
      event.preventDefault()
      stop()
    } else if (nearby && !event.repeat && (key === "e" || (key === "enter" && !(event.target as Element)?.closest("button,a")))) {
      event.preventDefault()
      visit(nearby)
    }
  }

  function release(event: KeyboardEvent) {
    held.delete(keyName(event))
  }

  class HarborScene extends Scene {
    private background!: Phaser.GameObjects.Image
    private light?: Phaser.GameObjects.Image
    private outgoing?: Phaser.GameObjects.RenderTexture
    private fadeProgress = 0
    private neighbor!: Phaser.GameObjects.Image
    private neighborShadow!: Phaser.GameObjects.Ellipse
    private walker!: Phaser.GameObjects.Image
    private walkerShadow!: Phaser.GameObjects.Ellipse
    private traveled = 0
    private routineTime = 0
    private captainShadow!: Phaser.GameObjects.Ellipse
    private tomas!: Phaser.GameObjects.Image
    private glints!: Phaser.GameObjects.Graphics
    private player!: Phaser.GameObjects.Image
    private shadow!: Phaser.GameObjects.Ellipse
    private trail!: Phaser.GameObjects.Graphics
    private target!: Phaser.GameObjects.Ellipse
    private walked = 0
    private facing = 0
    private offset = { x: 0, y: 0 }
    private zoom = 1

    preload() {
      this.load.once("loaderror", () => { if (!disposed) events.failed() })
      this.load.image("sanfelipe", "/sanfelipe.webp")
      this.load.image("pegasos", "/pegasos.webp")
      this.load.image("getsemani", "/getsemani.webp")
    }

    create() {
      if (disposed || !this.textures.exists("sanfelipe") || !this.textures.exists("pegasos") || !this.textures.exists("getsemani")) return
      this.background = this.add.image(0, 0, district).setOrigin(0).setDisplaySize(width, height)
      this.glints = this.add.graphics()
      this.trail = this.add.graphics()
      for (const actor of ["steven", "tomas", "vendor", "musician", "walker"] as const) {
        const texture = this.textures.addCanvas(actor, actor === "steven" || actor === "tomas" ? spriteSheet(actor) : localSheet(actor))!
        for (let frame = 0; frame < 12; frame++) texture.add(frame, 0, frame * 40, 0, 40, 48)
      }
      this.neighbor = this.add.image(0, 0, "vendor", 0).setOrigin(.5, 46 / 48).setScale(1.8)
      this.neighborShadow = this.add.ellipse(0, 0, 48, 15, 0x281526, .36)
      this.walker = this.add.image(0, 0, "walker", 0).setOrigin(.5, 46 / 48).setScale(1.65)
      this.walkerShadow = this.add.ellipse(0, 0, 40, 12, 0x281526, .32)
      this.target = this.add.ellipse(0, 0, 36, 17, 0xffefb7, .42).setStrokeStyle(3, 0xfff4bf).setVisible(false)
      this.captainShadow = this.add.ellipse(captain.x, captain.y, 48, 15, 0x281526, .36)
      this.tomas = this.add.image(captain.x, captain.y, "tomas", 0).setOrigin(.5, 46 / 48).setScale(1.8).setDepth(captain.y)
      this.shadow = this.add.ellipse(0, 0, 46, 15, 0x281526, .38)
      this.player = this.add.image(0, 0, "steven", 0).setOrigin(.5, 46 / 48).setScale(1.8)
      this.displayDistrict()
      this.scale.on("resize", this.layout, this)
      this.events.once("shutdown", () => this.scale.off("resize", this.layout, this))
      this.game.canvas.onpointerdown = event => {
        if (event.button || !event.isPrimary || paused) return
        const rect = this.game.canvas.getBoundingClientRect()
        const point = { x: (event.clientX - rect.left) / this.zoom + this.offset.x, y: (event.clientY - rect.top) / this.zoom + this.offset.y }
        for (const key of Object.keys(stops) as Stop[]) {
          const target = key === "talk" ? captain : key === "neighbor" ? neighbor()! : stops[key]!
          const radius = key === "talk" || key === "neighbor" ? 38 : 60
          const reach = key === "projection" ? 196 : 106
          if (Math.abs(point.x - target.x) < radius && point.y > target.y - reach && point.y < target.y + 14) {
            visit(key)
            return
          }
        }
        walk(point, null)
      }
      loaded = true
      events.ready()
    }

    illuminate(animate: boolean) {
      if (night) {
        const key = district + "-night"
        if (!this.textures.exists(key)) this.textures.addCanvas(key, nightTexture(district))
        if (!this.light) this.light = this.add.image(0, 0, key).setOrigin(0).setAlpha(0).setDepth(-1)
        this.light.setTexture(key)
      }
      if (!this.light) return
      this.tweens.killTweensOf(this.light)
      const alpha = night ? 1 : 0
      if (animate && !still && !reduced.matches) this.tweens.add({ targets: this.light, alpha, duration: 650 })
      else this.light.setAlpha(alpha)
    }

    private updateLocals(delta: number, local: Point) {
      if (district !== "pegasos" && district !== "getsemani") return
      const motion = !still && !reduced.matches
      const routine = routines[weather === "rain" ? "rain" : night ? "night" : weather]
      if (motion) {
        this.routineTime += delta
        this.traveled += delta * routine.speed
      }
      const phase = Math.floor(this.routineTime / 1800) % 4
      const vendor = district === "pegasos"
      let pose = vendor ? routine.vendor[phase] : routine.musician[phase]
      if (distance(position, local) <= 155) pose = position.x > local.x ? 6 : 3
      else if (!motion) pose = 0
      // Nico keeps time between conversations, with a faster rhythm after dark.
      const beat = motion && !vendor && pose === 0 && weather !== "rain"
        && this.routineTime % (night ? 600 : 900) < 160
      this.neighbor.setFrame(pose + (beat ? 1 : 0))
      if (vendor) {
        const toward = position.x - captain.x
        const facing = Math.abs(toward) < 50 ? 0 : toward > 0 ? 6 : 3
        this.tomas.setFrame(distance(position, captain) <= 155 ? facing : motion ? routine.captain[phase] : 0)
      }

      const lane = promenades[district]
      const span = lane.right - lane.left
      const leg = this.traveled % (2 * span)
      const horizontal = lane.left + Math.min(leg, 2 * span - leg)
      const stride = motion ? steps[Math.floor(leg / 9) % 4] : 0
      const opacity = Math.hypot(position.x - horizontal, position.y - lane.y) < 75 ? .25 : 1
      this.walker.setPosition(horizontal, lane.y).setDepth(lane.y).setAlpha(opacity).setFrame((leg < span ? 6 : 3) + stride)
      this.walkerShadow.setPosition(horizontal, lane.y).setAlpha(opacity)
    }

    private displayDistrict() {
      if (district === "vault" && !this.textures.exists("vault")) this.textures.addCanvas("vault", vaultTexture())
      this.background.setTexture(district).setDisplaySize(width, height).setDepth(-2)
      this.illuminate(false)
      const local = neighbor()
      for (const actor of [this.neighbor, this.neighborShadow, this.walker, this.walkerShadow]) actor.setVisible(!!local)
      if (local) {
        this.neighbor.setTexture(district === "pegasos" ? "vendor" : "musician", 0).setPosition(local.x, local.y).setDepth(local.y)
        this.neighborShadow.setPosition(local.x, local.y)
      }
      this.traveled = district === "pegasos" ? 450 : 220
      if (local) this.updateLocals(0, local)
      this.tomas.setVisible(district === "pegasos")
      this.captainShadow.setVisible(district === "pegasos")
      this.player.setPosition(position.x, position.y).setFrame(0)
      this.shadow.setPosition(position.x, position.y)
      this.facing = 0
      this.layout()
    }

    finishCrossfade() {
      this.outgoing?.destroy()
      this.outgoing = undefined
    }

    private captureDistrict() {
      if (still || reduced.matches) return this.finishCrossfade()

      // Keep the old camera framing and composite its lighting before fading.
      const frame = this.add.renderTexture(0, 0, Math.ceil(this.scale.width / this.zoom), Math.ceil(this.scale.height / this.zoom))
        .setOrigin(0).setScrollFactor(0).setDepth(-.5)
      frame.draw(this.background, -this.offset.x, -this.offset.y)
      if (this.light?.alpha) frame.draw(this.light, -this.offset.x, -this.offset.y)
      if (this.outgoing) {
        frame.draw(this.outgoing, 0, 0)
        this.finishCrossfade()
      }
      this.outgoing = frame
      this.fadeProgress = 0
    }

    cross(next: District) {
      this.captureDistrict()
      stop()
      this.clearTrail()
      district = next
      stops = districts[district].stops
      position = districts[district].start
      nearby = null
      events.nearby(null)
      this.displayDistrict()
      events.travel(district)
    }

    private layout() {
      const size = this.scale.gameSize
      this.zoom = district === "sanfelipe" || district === "vault"
        ? Math.max(size.width / 1780, size.height / height, .5)
        : Math.max(.66, size.width / 1570, size.height / 1110)
      this.outgoing?.setDisplaySize(size.width / this.zoom, size.height / this.zoom)
      this.cameras.main.setOrigin(0, 0).setZoom(this.zoom)
      this.follow(1, true)
    }

    private water(time: number) {
      this.glints.clear()
      if (still || reduced.matches || district !== "pegasos") return
      for (let index = 0; index < 38; index++) {
        const phase = time / 920 + index * 1.7
        const strength = Math.max(0, Math.sin(phase)) ** 4
        const left = (index % 2 ? 505 : 970) + index * 89 % 172
        const top = 990 + index * 71 % 201
        this.glints.fillStyle(night ? 0xafdafa : 0xfff8c8, strength * (night ? .38 : .8))
        this.glints.fillRect(left + Math.cos(phase) * 7, top, 17 * strength, 2)
      }
    }

    private follow(blend: number, force = false) {
      const previousX = this.offset.x
      const previousY = this.offset.y
      const visibleWidth = this.scale.width / this.zoom
      const visibleHeight = this.scale.height / this.zoom
      this.offset.x += (clamp(position.x - visibleWidth / 2, width - visibleWidth) - this.offset.x) * blend
      const focus = district === "sanfelipe" && this.scale.height > 540 ? .74 : .67
      this.offset.y += (clamp(position.y - visibleHeight * focus, height - visibleHeight) - this.offset.y) * blend
      if (previousX === this.offset.x && previousY === this.offset.y && !force) return
      this.cameras.main.setScroll(this.offset.x, this.offset.y)
      const local = neighbor() ?? { x: -100, y: -100 }
      const bubbleX = Math.round((local.x - this.offset.x) * this.zoom)
      const bubbleY = Math.round((local.y - this.offset.y - 94) * this.zoom)
      const short = this.scale.height <= 540
      const edge = short ? 8 : Math.max(12, Math.min(40, this.scale.width * .024))
      const docked = district === "vault" || this.scale.width <= 960 || short
      const gateLeft = this.scale.width - edge - 144
      const belowHeader = Math.ceil(edge + 100)
      let showBubble = bubbleX >= 25 && bubbleX <= this.scale.width - 25 &&
        bubbleY >= belowHeader && bubbleY < this.scale.height - 130 &&
        (!docked || bubbleX + 26 < gateLeft || bubbleY >= belowHeader + 68)
      const occupied: { left: number; top: number; half: number }[] = []
      const pins = (Object.keys(stops) as Stop[]).filter(name => name !== "neighbor")
      pins.sort((first, second) => distance(position, stops[first]!) - distance(position, stops[second]!))
      for (const name of pins) {
        const at = name === "talk" ? captain : stops[name]!
        const lift = name === "archive" || name === "cartography" ? 145 : name === "projection" ? 136 : name === "talk" ? 90 : name === "gate" && district === "pegasos" ? 132 : 70
        const projected = Math.round((at.x - this.offset.x) * this.zoom)
        const anchor = Math.round((at.y - this.offset.y) * this.zoom)
        const top = Math.max(belowHeader, anchor - Math.round(lift * this.zoom))
        const half = name === "talk" ? 51 : this.scale.width <= 560 || this.scale.height <= 500 ? 56 : 69
        const fixedGate = name === "gate" && docked
        const right = docked && top < belowHeader + 68 ? gateLeft : this.scale.width - 6
        const left = Math.max(half + 6, Math.min(right - half, projected))
        const clash = occupied.some(pin => Math.abs(pin.left - left) < pin.half + half && Math.abs(pin.top - top) < 50)
        const hidden = clash || Math.abs(left - projected) > 110 || anchor < 60 || top > this.scale.height - 126
        if (!hidden && !fixedGate) occupied.push({ left, top, half })
        if (!hidden && Math.abs(left - bubbleX) < half + 27 && Math.abs(top - bubbleY) < 52) showBubble = false
        const pin = events.markers[name]
        pin.style.setProperty("--placement", `translate3d(${left}px,${top}px,0) translate(-50%,-100%)`)
        pin.style.setProperty("--visibility", hidden ? "hidden" : "visible")
      }
      const bubble = events.markers.neighbor
      bubble.style.setProperty("--placement", showBubble ? `translate3d(${bubbleX}px,${bubbleY}px,0) translate(-50%,-100%)` : "none")
      bubble.style.setProperty("--visibility", showBubble ? "visible" : "hidden")
    }

    clearTrail() {
      this.trail.clear()
      this.target.setVisible(false)
    }

    private drawTrail() {
      this.clearTrail()
      const goal = path.at(-1)
      if (!goal) return
      this.target.setVisible(true).setPosition(goal.x, goal.y)
      // Anchor dots at the destination so they stay on the paving as the player moves.
      let end = goal
      let offset = 24
      for (let i = path.length - 2; i >= -1; i--) {
        const start = i < 0 ? position : path[i]
        const length = distance(end, start)
        for (; offset < length; offset += 23) {
          const x = Math.round(end.x + (start.x - end.x) * offset / length)
          const y = Math.round(end.y + (start.y - end.y) * offset / length)
          this.trail.fillStyle(0x34251a, .8).fillRect(x - 5, y - 4, 10, 9)
          this.trail.fillStyle(0xffde80).fillRect(x - 3, y - 3, 6, 5)
        }
        offset -= length
        end = start
      }
    }

    update(time: number, delta: number) {
      if (!loaded || disposed || paused) return
      if (this.outgoing) {
        this.fadeProgress += delta / 340
        if (still || reduced.matches || this.fadeProgress >= 1) this.finishCrossfade()
        else this.outgoing.setAlpha((1 + Math.cos(Math.PI * this.fadeProgress)) / 2)
      }
      this.water(time)
      const move = { ...stick }
      for (const key of held) {
        const vector = directions[key]
        if (vector) { move.x += vector.x; move.y += vector.y }
      }
      const elapsed = Math.min(delta, 40)
      const length = Math.hypot(move.x, move.y)
      const previous = position
      if (length > .1) {
        clearRoute()
        const speed = (held.has("shift") ? .30 : .19) * elapsed / Math.max(1, length)
        position = routes[district].step(position, { x: move.x * speed, y: move.y * speed })
      } else if (path.length) {
        const next = path[0]
        const fraction = Math.min(1, elapsed * .26 / distance(position, next))
        position = { x: position.x + (next.x - position.x) * fraction, y: position.y + (next.y - position.y) * fraction }
        if (fraction === 1) path.shift()
      }
      const moved = distance(position, previous)
      if (moved > .01) {
        const horizontal = position.x - previous.x
        const vertical = position.y - previous.y
        this.facing = Math.abs(horizontal) > Math.abs(vertical) ? (horizontal < 0 ? 3 : 6) : (vertical < 0 ? 9 : 0)
        this.walked += moved
        if (this.walked >= 42) {
          this.walked %= 42
          events.step()
        }
      }
      const local = neighbor()
      if (local) this.updateLocals(elapsed, local)
      const stride = moved > .01 && !reduced.matches ? steps[Math.floor(this.walked / 10.5)] : 0
      this.player.setPosition(position.x, position.y).setDepth(position.y).setFrame(this.facing + stride)
      this.shadow.setPosition(position.x, position.y)
      if (path.length || this.target.visible) this.drawTrail()
      this.follow(still || reduced.matches ? 1 : 1 - Math.exp(-elapsed / 85), moved > .01)
      const close = (Object.keys(stops) as Stop[]).find(name =>
        name === "neighbor" ? local && distance(position, local) < 100 : name === "talk" ? distance(position, captain) < 102 : distance(position, stops[name]!) < 85
      ) ?? null
      if (nearby !== close) {
        nearby = close
        events.nearby(close)
      }
      if (!path.length && destination) {
        const action = destination
        const connection = onward
        stop()
        if (distance(position, stops[action]!) < 5) {
          if (action === "gate" || action === "archive") {
            let next = action === "archive" ? "vault" as const : exits[district]
            if (action === "gate" && connection && district !== "vault") {
              next = connection in districts.pegasos.stops ? "pegasos"
                : connection in districts.getsemani.stops ? "getsemani" : "sanfelipe"
            }
            this.cross(next)
            if (connection) visit(connection)
          } else events.arrive(action)
        }
      }
      reportRoute()
    }
  }

  const scene = new HarborScene()
  const game = new Game({
    parent, type: CANVAS, scene, banner: false, autoFocus: false,
    input: { keyboard: false, mouse: false, touch: false }, audio: { noAudio: true },
    scale: { mode: Scale.NONE, width: parent.clientWidth, height: parent.clientHeight },
    backgroundColor: "#102738", pixelArt: true,
  })
  const observer = new ResizeObserver(() => {
    if (disposed || !game.isBooted || !parent.clientWidth || !parent.clientHeight) return
    if (game.scale.width === parent.clientWidth && game.scale.height === parent.clientHeight) return
    game.scale.resize(parent.clientWidth, parent.clientHeight)
    if (paused) game.loop.tick()
  })
  observer.observe(parent)
  window.addEventListener("keydown", press)
  window.addEventListener("keyup", release)
  window.addEventListener("blur", clearInputs)
  return {
    visit,
    cancelRoute: clearRoute,
    cameraView() {
      if (!loaded || disposed || !paused) return null
      scene.finishCrossfade()
      scene.clearTrail()
      game.loop.tick()
      // A resize may clear the game canvas while the camera component loads.
      const photo = document.createElement("canvas")
      photo.width = game.canvas.width
      photo.height = game.canvas.height
      const context = photo.getContext("2d")
      if (!context) return null
      context.drawImage(game.canvas, 0, 0)
      return photo
    },
    travelTo(next: District) {
      if (loaded && !disposed && next !== district) scene.cross(next)
    },
    setStill(value: boolean) {
      still = value
      if (still && loaded) {
        scene.finishCrossfade()
        scene.illuminate(false)
        if (paused) game.loop.tick()
      }
    },
    setWeather(value: WeatherMode) {
      weather = value
    },
    setNight(value: boolean) {
      night = value
      if (loaded) {
        scene.illuminate(!paused)
        if (paused) game.loop.tick()
      }
    },
    steer: (vector: Point) => { if (!paused) stick = vector },
    pause(value: boolean) {
      paused = value
      stop()
      if (value) {
        if (reported) scene.clearTrail()
        reportRoute()
        game.loop.sleep()
      } else game.loop.wake()
    },
    destroy() {
      disposed = true
      observer.disconnect()
      window.removeEventListener("keydown", press)
      window.removeEventListener("keyup", release)
      window.removeEventListener("blur", clearInputs)
      if (paused) game.loop.wake()
      game.destroy(true)
    },
  }
}
