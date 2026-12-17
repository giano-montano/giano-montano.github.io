/** Datos de la persona: salen de la base (§2, §3, §5, §9). Nada Interno. */
export const sitio = {
  nombre: 'Giano Montaño',
  nombreCompleto: 'Giano Sebastian Montaño Cruz',
  titular: 'Full Stack & AI Engineering',
  formacion: 'Egresado de Ingeniería Informática, PUCP',
  tesis: 'Construyo con agentes de IA: yo decido la arquitectura, pongo las reglas y reviso.',
  linea:
    'Full stack, de punta a punta: requisitos con el cliente, arquitectura, desarrollo y despliegue en la nube.',
  descripcion:
    'Full stack y AI engineering. Construyo software de punta a punta y trabajo con agentes de IA: decido la arquitectura, pongo las reglas y reviso lo que generan.',
  correo: 'gianomontanoc@gmail.com',
  github: 'https://github.com/giano-montano',
  linkedin: 'https://www.linkedin.com/in/giano-montano/',
  cv: '/cv.pdf',
  repo: 'https://github.com/giano-montano/giano-montano.github.io',
} as const;

export const agentes = {
  tesis: 'Reglas, decisiones y handoffs escritos, para que personas y agentes trabajen sobre lo mismo.',
  puntos: [
    {
      titulo: 'Reglas escritas para un equipo',
      texto:
        'En el proyecto del museo escribí el AGENTS.md que siguen los agentes de los 11: si el cambio toca más de un archivo, primero un plan y el visto bueno; nada se da por hecho sin correr las pruebas; ningún merge con el CI en rojo; los agentes nunca abren datos reales.',
      proyecto: 'museo',
    },
    {
      titulo: 'Decisiones escritas',
      texto:
        'En la tesis y en el museo, la arquitectura y sus alternativas descartadas están documentadas en el repo, para que personas y agentes trabajen sobre lo mismo.',
      proyecto: 'infoknows',
    },
    {
      titulo: 'Coordinación entre personas y agentes',
      texto: 'En Reading Companion definí los handoffs con los que 5 personas y sus agentes trabajaron a la vez.',
      proyecto: 'reading-companion',
    },
    {
      titulo: 'También con clientes',
      texto: 'En VentRey, un proyecto de DSC Consulting, definí reglas parecidas.',
      proyecto: null,
    },
  ],
  evidencia: {
    texto: 'Ver el AGENTS.md',
    url: 'https://github.com/giano-montano/sistema-guardian-mapache-dsc-de-gestion-de-colecciones/blob/main/AGENTS.md',
  },
} as const;

export const stack = [
  {
    grupo: 'Desarrollo',
    items: ['TypeScript/JavaScript', 'React', 'Next.js', 'Astro', 'Svelte', 'Node.js', 'Hono', 'Python (FastAPI)', 'Java (Spring Boot)', 'SQL (PostgreSQL)', 'APIs REST'],
  },
  {
    grupo: 'IA',
    items: ['LLMs', 'RAG', 'Agentes y tool calling', 'Salidas estructuradas', 'Evaluación (precisión, exhaustividad, Recall@k)', 'Embeddings', 'PydanticAI', 'ChromaDB', 'Neo4j', 'Claude Code'],
  },
  {
    grupo: 'Nube y DevOps',
    items: ['AWS (Lambda, RDS, S3, EC2)', 'Terraform', 'Docker', 'GitHub Actions', 'Cloudflare', 'NGINX', 'Linux', 'Kubernetes (básico)', 'Git'],
  },
  { grupo: 'Idiomas', items: ['Español nativo', 'Inglés intermedio'] },
] as const;

export const sobreMi = {
  intro:
    'Egresé de Ingeniería Informática de la PUCP, con concentración en IA y la tesis sustentada en diciembre de 2026. Soy Vicepresidente de Tecnología de DSC PUCP, donde lidero su línea de servicios web. He desarrollado software para una facultad de la UNMSM, para el Instituto Geofísico del Perú, como practicante, y para clientes freelance. Busco un rol full stack o de ingeniería de IA en un producto con usuarios reales.',
  ciudad:
    'Fuera del código: me muevo en bicicleta para casi todo desde hace unos cuatro años, y pienso mucho en urbanismo, sostenibilidad y caminabilidad. Puedo hablar horas de eso.',
  hechos: [
    { titulo: 'Reto Ciclovial', detalle: 'Ganamos diseñando infraestructura ciclovial, con un equipo que conocí ese mismo día.' },
    { titulo: 'Reto de Innovación Ambiental PUCP', detalle: 'Tercer puesto con el equipo Green Cycle: Eco-Filamento 3D, economía circular en el campus.' },
    { titulo: 'Limpieza de la playa Agua Dulce', detalle: 'Voluntario con Ubuntu Perú, en enero de 2026.' },
  ],
} as const;

export const capitulos = [
  { n: 1, id: 'equipos', titulo: 'En equipo', bajada: 'Proyectos con otras personas. En cada uno separo lo que hice yo de lo que hizo el equipo.' },
  { n: 2, id: 'comunidad', titulo: 'Comunidad', bajada: 'En DSC PUCP y con otras agrupaciones: programas que ideé y coordiné, eventos y capacitaciones.' },
  { n: 3, id: 'solo', titulo: 'Solo, de punta a punta', bajada: 'Proyectos que hice solo: requisitos, arquitectura, código y despliegue.' },
  { n: 4, id: 'ideas', titulo: 'Ideas que se repiten', bajada: 'Las mismas ideas aparecen en proyectos distintos. Elige una para ver dónde.' },
  { n: 5, id: 'tambien', titulo: 'También construí', bajada: 'Proyectos más chicos, hackathons y herramientas, con lo que hice en cada uno.' },
  { n: 6, id: 'trayectoria', titulo: 'Trayectoria y logros', bajada: '' },
  { n: 7, id: 'sobre-mi', titulo: 'Sobre mí', bajada: '' },
] as const;
