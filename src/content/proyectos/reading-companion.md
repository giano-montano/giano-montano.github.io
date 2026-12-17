---
titulo: "Reading Companion"
tipo: equipo
capitulo: 1
orden: 2
contexto: "Agente educativo con RAG · equipo de 5"
anio: 2026
posicion: { x: 896, y: 168, r: 46, etiqueta: arriba }
equipo: 5
ficha: "equipo de 5 · FastAPI · RAG"
destacado: "El anti-spoiler está en la recuperación"
resumen: "Un compañero de lectura para escolares que sabe hasta dónde leyó cada uno. Responde dudas con citas del libro y hace preguntas de comprensión."
miParte: "La arquitectura inicial, el router, el control anti-spoiler, la herramienta de evaluación de comprensión y la API. También definí cómo íbamos a colaborar: handoffs escritos entre las personas y sus agentes de IA."
elEquipo: "Brayan Ávila, Aaron Arana, Rodrigo Chang y Erick Olivares. Trabajamos a la vez, cada uno con sus agentes, coordinados por los handoffs que quedaron en el repo (agent_log/)."
cifras:
  - { valor: "5", unidad: "personas", contexto: "y sus agentes desarrollando en paralelo" }
  - { valor: "6", unidad: "escolares", contexto: "probaron el prototipo" }
decision: "El anti-spoiler está en la recuperación, no en el prompt: el sistema no puede recuperar fragmentos que el lector todavía no leyó. Un LLM pequeño clasifica cada pregunta y uno mayor genera la respuesta."
limites: "Es un prototipo académico. El resumen y el grafo de personajes quedaron sin implementar, y las ilustraciones fallaban con frecuencia."
stack: ["Python", "FastAPI", "ChromaDB", "React"]
medios:
  - { tipo: video, youtube: "6d9IIVmy-bo", poster: "yt-reading-companion.jpg", titulo: "Reading Companion: demo en video" }
enlaces:
  - { tipo: repo, url: "https://github.com/giano-montano/reading-companion" }
  - { tipo: video, url: "https://youtu.be/6d9IIVmy-bo" }
ideas:
  - { idea: rag, porque: "el anti-spoiler vive en la recuperación" }
  - { idea: agentes, porque: "handoffs entre 5 personas y sus agentes" }
  - { idea: guiar, porque: "definí cómo iba a trabajar el equipo" }
caso: true
glifo: read
---

Un libro se lee de a pocos. Si un escolar le pregunta algo a un asistente cualquiera, la respuesta puede contarle lo que todavía no leyó. Reading Companion sabe en qué parte va cada lector: responde con citas del libro y le hace preguntas de comprensión sobre lo que ya leyó.

Lo construimos cinco personas en muy poco tiempo, cada una con sus agentes de IA. Para que eso no terminara en cinco proyectos distintos, definí un sistema de handoffs escritos: cada handoff es un documento autocontenido para la siguiente persona y su agente, con lo que ya funciona, cómo usarlo, las trampas que conviene evitar y lo que va a cambiar. Quedaron 28 en `agent_log/`, en el repo.
