---
titulo: "Leo, el presidente digital de DSC"
corto: "Leo bot"
tipo: documento
capitulo: 5
orden: 26
contexto: "Experimento propio · DSC PUCP"
anio: 2026
resumen: "Un humano digital del presidente de DSC PUCP: un avatar 3D que responde preguntas sobre el club a partir de sus documentos."
miParte: "15 de los 16 commits. También hice el modelo 3D de Leo con IA, a través del MCP de Blender."
decision: "Sin base vectorial: los embeddings viven en un archivo binario que se carga en memoria. La búsqueda combina BM25 y embeddings con RRF, un reranker ordena lo recuperado y un portón decide si hay contexto suficiente para responder o si toca decir que no sabe."
limites: "El repo es privado, así que va sin enlace."
stack: ["Next.js", "BM25", "RRF", "Groq", "Blender"]
glifo: leo
medios:
  - { tipo: captura, archivo: "leo.png", dominio: "leo-bot-lovat.vercel.app", alt: "Leo, un avatar 3D del presidente de DSC con la polera del club, junto a un chat que lo saluda: «¡Hey! Soy Leo, de DSC PUCP»." }
enlaces:
  - { tipo: demo, url: "https://leo-bot-lovat.vercel.app" }
ideas:
  - { idea: rag, porque: "BM25 y embeddings fusionados con RRF, y un reranker antes de responder" }
  - { idea: medir, porque: "el portón se calibró con 27 preguntas de prueba, incluidas algunas trampa" }
---
