---
titulo: "Museo Luis Repetto"
tipo: equipo
capitulo: 1
orden: 1
contexto: "Proyecto de curso · equipo de 11"
anio: 2026
posicion: { x: 556, y: 168, r: 46, etiqueta: arriba }
equipo: 11
ficha: "equipo de 11 · Hono · React · AWS"
destacado: "Arquitectura, Terraform y CI/CD"
resumen: "Sistema de gestión de colecciones para el Museo Luis Repetto. Un prototipo desplegado en AWS, hecho en un curso por un equipo de 11."
miParte: "Arquitecto de software. Hice el laboratorio de arquitectura, el modelo C4, la infraestructura en Terraform, el CI/CD y el prototipo base (autenticación, usuarios y piezas) que el equipo usó como plantilla. Escribí el AGENTS.md que siguieron los agentes de todos. Participé en los requisitos y en las reuniones con el museo."
elEquipo: "Los módulos funcionales, su interfaz y la IA integrada."
cifras:
  - { valor: "≤ 173", unidad: "ms p95", contexto: "con 10 usuarios buscando durante una importación de Excel, sin errores (laboratorio, 20,000 piezas sintéticas)" }
  - { valor: "134", unidad: "ms p95", contexto: "en la búsqueda por código, en caliente (laboratorio)" }
  - { valor: "≤ 5", unidad: "s", contexto: "para importar 4,380 filas de Excel (laboratorio)" }
decision: "Que 11 personas y sus agentes trabajaran sobre lo mismo. La arquitectura y sus alternativas descartadas quedaron escritas en el repo, el AGENTS.md fijó las reglas para todos los agentes y el prototipo base dio el patrón que siguieron los módulos. Antes de fijar la arquitectura, la probé con carga."
limites: "Es un prototipo de curso desplegado en AWS Academy Learner Lab, no un sistema en producción. Las cifras son de laboratorio, con datos sintéticos."
stack: ["TypeScript", "Node", "Hono", "React", "PostgreSQL", "AWS Lambda", "RDS", "S3", "Terraform", "GitHub Actions", "LikeC4"]
medios:
  - { tipo: video, youtube: "t1noDc0mua0", poster: "yt-museo.jpg", titulo: "Colecciones MATP: presentación final del equipo" }
  - { tipo: diagrama, archivo: "museo-c4.png", alt: "Diagrama C4 de despliegue: la SPA llama a la API en AWS Lambda, que usa PostgreSQL en RDS, un bucket de S3 y dos servicios externos de IA.", pie: "Modelo C4, vista de despliegue, generada desde el modelo LikeC4 del repo." }
enlaces:
  - { tipo: repo, url: "https://github.com/giano-montano/sistema-guardian-mapache-dsc-de-gestion-de-colecciones" }
  - { tipo: documento, url: "https://github.com/giano-montano/sistema-guardian-mapache-dsc-de-gestion-de-colecciones/blob/main/AGENTS.md", texto: "Ver el AGENTS.md" }
  - { tipo: video, url: "https://youtu.be/t1noDc0mua0" }
ideas:
  - { idea: agentes, porque: "escribí el AGENTS.md del equipo" }
  - { idea: medir, porque: "pruebas de carga antes de fijar la arquitectura" }
  - { idea: nube, porque: "Terraform, Lambda y RDS" }
  - { idea: guiar, porque: "el prototipo base que usaron los 11" }
caso: true
glifo: museo
---

El Museo Luis Repetto necesitaba gestionar sus colecciones: registrar piezas, buscarlas e importar inventarios desde Excel. Lo hicimos como proyecto de un curso (DP2), en un equipo de 11, con reuniones con el museo.

Con 11 personas escribiendo código a la vez, y cada una con sus agentes de IA, el riesgo era que cada módulo se armara a su manera. Mi trabajo fue definir sobre qué se construía: la arquitectura, la infraestructura, el pipeline y un prototipo base que sirviera de plantilla.

En el `AGENTS.md` que escribí, los agentes de todos siguen las mismas reglas:

- si el cambio toca más de un archivo, primero un plan y el visto bueno;
- nada se da por hecho sin correr las pruebas;
- revisión del código antes de cada merge, y ningún merge con el CI en rojo;
- los agentes nunca abren datos reales del museo.
