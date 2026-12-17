---
titulo: "InfoKnows"
tipo: investigacion
capitulo: 3
orden: 1
contexto: "Tesis · PUCP"
anio: 2026
posicion: { x: 190, y: 246, r: 46, etiqueta: arriba }
equipo: 1
ficha: "tesis · Python · Neo4j · Svelte · AWS"
destacado: "El LLM propone; 15 reglas deciden"
resumen: "El currículo de Ingeniería Informática como grafo de conocimiento: qué concepto hace falta para entender otro, y de qué sílabo salió cada dato."
miParte: "Autor de la tesis, con la asesoría de Héctor Andrés Melgar. Hice ÑAN, el módulo que construye el grafo a partir de los sílabos en PDF; la API; InfoKnows, la web para navegarlo; y el despliegue en AWS."
cifras:
  - { valor: "818", unidad: "nodos", contexto: "y 2,898 relaciones, sin violaciones de las reglas (corrida final, 13 sílabos)" }
  - { valor: "83.3%", unidad: "precisión", contexto: "y 85.1% de exhaustividad en los 13 sílabos" }
  - { valor: "78.8%", unidad: "precisión", contexto: "en los 2 sílabos que no se usaron para ajustar el prompt" }
  - { valor: "542", unidad: "pruebas", contexto: "automatizadas en el módulo del grafo" }
decision: "El LLM propone, pero no escribe. Lee el sílabo y sugiere temas, conceptos y relaciones; 15 reglas de integridad deciden qué entra al grafo. Si una sola falla, se rechaza el documento entero. Cada dato enlaza al sílabo del que salió."
limites: "La anotación de referencia la redactó un LLM, la revisé yo y se contrastó con dos extracciones humanas independientes. Son 13 sílabos de un solo semestre. La demo corre en un laboratorio de AWS que se apaga, así que por ahora se enlaza el repo, que tiene capturas."
stack: ["Python", "PydanticAI", "Docling", "OWL/HermiT", "Neo4j", "FastAPI", "Svelte", "D3", "Docker Compose", "Caddy", "AWS EC2"]
medios:
  - { tipo: captura, archivo: "infoknows-grafo.png", dominio: "infoknows · demo local", alt: "InfoKnows mostrando el grafo alrededor del tema Administración de memoria: su unidad, su sílabo, los temas vecinos y los siete conceptos que contiene." }
  - { tipo: captura, archivo: "infoknows-auditoria.png", dominio: "infoknows · panel del operador", alt: "Auditoría de cierre de una corrida: cada regla de integridad con su enunciado y cero violaciones." }
  - { tipo: captura, archivo: "infoknows-antes.png", dominio: "infoknows · demo local", alt: "InfoKnows mostrando, para un tema, los conceptos que hace falta conocer antes." }
  - { tipo: diagrama, archivo: "infoknows-c4.png", alt: "Diagrama C4 de contenedores de InfoKnows: la aplicación web, la API, el worker de ingesta (único que escribe en el grafo), Neo4j y los almacenes de hechos, documentos y estado.", pie: "Modelo C4, vista de contenedores (del repo)." }
  - { tipo: captura, archivo: "infoknows-camino.png", dominio: "infoknows · demo local", alt: "InfoKnows mostrando el camino de cursos hasta un tema." }
enlaces:
  - { tipo: repo, url: "https://github.com/giano-montano/informatics-engineering-knowledge-graph" }
  - { tipo: documento, url: "https://cdn.jsdelivr.net/gh/giano-montano/informatics-engineering-knowledge-graph@main/docs/poster-waimlap-2026.pdf", texto: "Ver el póster (WAIMLAp 2026)" }
ideas:
  - { idea: ia, porque: "si falla una de las 15 reglas, se rechaza el documento" }
  - { idea: grafos, porque: "el currículo es el grafo" }
  - { idea: medir, porque: "78.8% en sílabos que no se usaron para ajustar" }
  - { idea: nube, porque: "Docker Compose y Caddy en EC2" }
caso: true
glifo: info
---

El plan de estudios dice qué curso va antes que otro, pero no qué concepto hace falta para entender otro. En una encuesta a 154 estudiantes, el 83% dijo que quiere ver qué conceptos previos necesita un tema.

**InfoKnows** es la web para navegar ese grafo. **ÑAN** es el módulo que lo construye: lee sílabos en PDF, un LLM propone temas, conceptos y relaciones, y un conjunto de reglas decide qué se escribe.

Lo expuse como póster en WAIMLAp 2026 (Lima, 18 al 20 de noviembre): «ÑAN: From Syllabus PDFs to an Audited Knowledge Graph of the Computing Curriculum», de G. S. Montaño Cruz, H. A. Melgar Sasieta y E. Quispe Vilchez.
