---
titulo: "Club Bedrock"
tipo: equipo
capitulo: 5
orden: 0
contexto: "Ingeniería de Software · PUCP"
anio: 2025
equipo: 9
ficha: "equipo de 9 · Bun · Hono · Drizzle · MySQL"
destacado: "Membresías y pagos: un tercio del backend"
resumen: "Sistema para gestionar un club social: membresías y familiares, cuotas y pagos, reservas, eventos y academias, con un panel para cada rol. Llegó al Xpostem PUCP como el mejor proyecto de su salón."
miParte: "El backend del módulo de membresías y pagos: solicitudes de ingreso con cónyuge y familiares, tipos de miembro, suspensión, anulación y reactivación, cuotas prorrateadas, recibos y moras. El modelo de datos de ese módulo fue cambiando conmigo durante el desarrollo, y documenté sus endpoints para que el frontend trabajara sobre un contrato claro. También aporté en los requisitos y en el diseño de las pantallas de membresía en Figma. En el Xpostem, cuando un bug frenó la demo en producción, lo corregí ahí mismo."
elEquipo: "Scrum, en 4 células de 2 personas (una de front y una de back) más un QA. Las reservas, los eventos y las academias los hicieron otras células, y los pases a producción, otra persona."
cifras:
  - { valor: "33", unidad: "%", contexto: "de las líneas vivas del backend son mías, el mayor aporte individual (según git blame)" }
  - { valor: "17", unidad: "tablas", contexto: "del modelo de datos, entre membresías, pagos y cuentas, pasaron por mis manos" }
aprendizaje: "Un diagrama de clases poco riguroso nos obligó a rehacer modelos a mitad del desarrollo. Desde ahí sé que un C4 que baja demasiado deja de servir, y que lo que hay que fijar temprano es el contrato de la API, escrito, para que el frontend no tenga que adivinar."
limites: "Proyecto de curso. Las capturas son del sistema con datos de prueba."
stack: ["TypeScript", "Bun", "Hono", "Drizzle", "MySQL", "React"]
medios:
  - { tipo: captura, archivo: "bedrock-socio-cuotas.png", dominio: "club bedrock · socio", nota: "Datos de prueba", alt: "Vista del socio: su membresía activa, el saldo pendiente, la tabla de recibos con pagar o ver, y los botones para suspender o anular la membresía." }
  - { tipo: captura, archivo: "bedrock-socio-familiares.png", dominio: "club bedrock · familiares", nota: "Datos de prueba", alt: "Gestión de familiares: cónyuge e hijos con su solicitud aprobada, y una solicitud de inclusión en revisión." }
  - { tipo: foto, archivo: "bedrock-poster.jpg", alt: "Póster de Club Bedrock en el Xpostem: descripción del sistema, las 9 personas del equipo, cómo se organizó en células de backend y frontend más un tester, el stack y el proyecto en cifras (65 historias de usuario y más de 1,500 commits).", pie: "Póster del Xpostem PUCP 2025-1" }
  - { tipo: captura, archivo: "bedrock-mem-operaciones.png", dominio: "club bedrock · membresías", nota: "Datos de prueba", alt: "Panel de membresías: buscar un socio y revisar solicitudes de suspensión pendientes, aprobadas o rechazadas." }
# TODO: enlazar el repo (VladCan/PrototipoArquitectura) si vuelve a ser público; el 17/12/2026 daba 404 por privado.
glifo: club
---
