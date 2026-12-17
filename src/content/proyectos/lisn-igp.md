---
titulo: "Monitoreo LISN · IGP"
corto: "LISN · IGP"
tipo: cliente
capitulo: 5
orden: 4
contexto: "Prácticas preprofesionales · IGP"
anio: 2026
posicion: { x: 1078, y: 524, r: 20, etiqueta: arriba }
resumen: "App en React Native y API en FastAPI para monitorear la transmisión de datos de más de 50 instrumentos ionosféricos de la red LISN, del Instituto Geofísico del Perú."
ficha: "prácticas · React Native · FastAPI · Kubernetes"
destacado: "Más de 50 instrumentos, de un vistazo"
miParte: "Como practicante: la app, la API, los contenedores y los manifests base de Kubernetes. Coordiné el despliegue con el área de Redes y, al terminar, gestioné el traspaso del repositorio a la institución."
cifras:
  - { valor: "50+", unidad: "instrumentos", contexto: "de la red LISN" }
decision: "Avisar solo cuando importa. Cada 60 segundos, la API revisa el estado de cada instrumento activo y lo compara con el anterior. Solo cuando uno pasa de en línea o en alerta a fuera de línea manda una notificación push (FCM, topic igp-alerts). El primer ciclo solo registra los estados, para no avisar de más al arrancar."
limites: "El repo original es privado. El público muestra lo que el IGP me permitió: la arquitectura y la infraestructura."
stack: ["React Native", "FastAPI", "Docker", "Kubernetes"]
medios:
  - { tipo: captura, archivo: "lisn-mapa.png", dominio: "diseño en Figma · mapa", vertical: true, alt: "El diseño de la app en un teléfono: mapa de Sudamérica con las estaciones de la red LISN, verdes si transmiten y una roja que no." }
  - { tipo: captura, archivo: "lisn-lista.png", dominio: "diseño en Figma · lista", vertical: true, alt: "El diseño de la app en un teléfono: lista de instrumentos con su ubicación y su estado, en línea o fuera de línea." }
  - { tipo: diagrama, archivo: "lisn-c4.png", alt: "Diagrama C4 de contenedores: el trabajador del ROJ usa la app móvil, que llama a la API en FastAPI, que lee el estado de los instrumentos del servidor de datos LISN y manda notificaciones.", pie: "Modelo C4, vista de contenedores." }
  - { tipo: video, youtube: "rW0R42Yfd1c", poster: "yt-lisn.jpg", titulo: "Demo de la app de monitoreo", vertical: true }
enlaces:
  - { tipo: video, url: "https://youtube.com/shorts/rW0R42Yfd1c", texto: "Ver la demo en video" }
  - { tipo: repo, url: "https://github.com/giano-montano/monitoring-app" }
ideas:
  - { idea: nube, porque: "contenedores y manifests de Kubernetes" }
glifo: lisn
---
