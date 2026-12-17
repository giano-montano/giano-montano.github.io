---
titulo: "Representaciones Guevara"
corto: "Guevara"
tipo: cliente
capitulo: 3
orden: 3
contexto: "Freelance · en línea"
anio: 2026
posicion: { x: 905, y: 712, r: 44 }
equipo: 1
ficha: "cliente · Astro · Pages CMS"
destacado: "Editable sin código ni servidor"
resumen: "Web de una empresa de maquinaria para las industrias alimentaria y plástica: catálogo de 22 equipos, análisis de proyectos, servicio técnico y contacto por WhatsApp."
miParte: "Diseño, desarrollo y despliegue. El sitio lleva mi crédito."
cifras:
  - { valor: "22", unidad: "equipos", contexto: "en el catálogo, editables desde Pages CMS" }
  - { valor: "100", unidad: "Lighthouse", contexto: "en rendimiento, accesibilidad, buenas prácticas y SEO, en móvil y escritorio (medido el 16/12/2026)" }
decision: "Un sitio estático en Astro con Pages CMS: es ligero, y el administrador edita el contenido sin tocar código ni mantener un servidor. Al migrar, apunté el dominio a Cloudflare conservando los registros de correo, para no afectar las cuentas de la empresa."
limites: null
stack: ["Astro", "Pages CMS", "Cloudflare"]
medios:
  - { tipo: captura, archivo: "guevara.png", dominio: "representacionesguevara.com", alt: "Portada de la web de Representaciones Guevara: maquinaria para la industria alimentaria y plástica." }
enlaces:
  - { tipo: sitio, url: "https://www.representacionesguevara.com/" }
ideas:
  - { idea: cms, porque: "el administrador edita sin tocar código" }
  - { idea: nube, porque: "dominio a Cloudflare sin romper el correo" }
caso: true
glifo: gue
---

La web anterior de la empresa era un WordPress antiguo: estaba rota y era difícil de mantener. Hacía falta un sitio que mostrara el catálogo, que cargara rápido y que alguien de la empresa pudiera actualizar sin depender de mí.
