"use client"

import { useState } from "react"
import Image from "next/image"
import { projects } from "@/lib/content"
import { useLanguage } from "@/lib/language-context"
import { Stamp, type StampPlace } from "./stamp"
import styles from "./project-dossier.module.css"

const names: Record<StampPlace, string> = {
  agency: "Reserday",
  residence: "iHabitar",
  projection: "Introduce",
  cartography: "What to do Cartagena",
  calendar: "Casa Vida",
  clinic: "Reformar IPS",
  privacy: "Grupo La Fe",
}

export function ProjectDossier({ mission }: { mission: StampPlace }) {
  return <Page key={mission} mission={mission} />
}

function Page({ mission }: { mission: StampPlace }) {
  const { language } = useLanguage()
  const es = language === "es"
  const [opened, setOpened] = useState(false)
  const project = projects.find(({ name }) => name === names[mission])!

  return (
    <details
      className={styles.dossier}
      lang={language}
      data-dossier={mission}
      onToggle={(event) => { if (event.currentTarget.open) setOpened(true) }}
    >
      <summary>
        <Stamp place={mission} />
        <span>
          <small>{es ? "Diario · Ficha técnica" : "Journal · Tech sheet"}</small>
          <strong>{project.name}{project.status === "beta" && <em>Beta</em>}</strong>
        </span>
      </summary>
      <div className={styles.page}>
        {opened && project.image && (
          <Image
            className={styles.shot}
            src={project.image}
            width={1200}
            height={750}
            sizes="(max-width: 540px) 100vw, 500px"
            alt={es ? `Captura de ${project.name}` : `Screenshot of ${project.name}`}
          />
        )}
        <p className={styles.meta}>
          {project.sector[language]}
          {project.role && <span>{project.role[language]}</span>}
        </p>
        <p>{project.summary[language]}</p>
        <h3>{es ? "Despliegue" : "Deployment"}</h3>
        <p>{project.operated[language]}</p>
        <h3>{es ? "Tecnologías" : "Stack"}</h3>
        <ul>
          {project.stack.map((item) => <li key={item}>{item}</li>)}
        </ul>
        <a href={project.url} target="_blank" rel="noopener noreferrer">
          {es ? "Visitar" : "Visit"} {project.domain} <span aria-hidden="true">↗</span>
        </a>
      </div>
    </details>
  )
}
