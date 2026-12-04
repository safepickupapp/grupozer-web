// Levantamiento Green Box — preguntas de opción múltiple.
// Foco: leads → prospectos → oportunidades → venta → visita → instalación → aceptación.

export type Question = {
  id: string;
  t: string; // texto de la pregunta
  h?: string; // ayuda
  k: "one" | "many";
  max?: number;
  r: boolean; // obligatoria
  x?: boolean; // admite "Otro"
  o: string[];
};

export type Section = { t: string; d: string; q: Question[] };

export const SECTIONS: Section[] = [
  {
    t: "Leads: cómo llegan los interesados",
    d: "Desde que alguien pregunta por primera vez hasta que alguien de Green Box lo atiende.",
    q: [
      { id: "origen", t: "¿Por dónde llegan los interesados?", h: "Marque todas las que apliquen.", k: "many", r: true, x: true, o: ["Referidos de clientes", "WhatsApp", "Llamadas", "Correo", "Página web", "Instagram / Facebook / LinkedIn", "Licitaciones", "Eventos y ferias", "Aliados (bancos, constructoras, distribuidores)"] },
      { id: "volumen", t: "¿Cuántos interesados nuevos reciben al mes, aproximadamente?", k: "one", r: true, o: ["Menos de 10", "10 a 30", "31 a 100", "Más de 100", "No lo sabemos"] },
      { id: "registro", t: "¿Dónde queda registrado el interesado y su seguimiento?", h: "Marque todas las que apliquen.", k: "many", r: true, x: true, o: ["CRM de ADM Cloud", "Excel o Google Sheets", "Conversaciones de WhatsApp", "Correo", "Libreta o de memoria", "Otro CRM"] },
      { id: "respuesta", t: "¿En cuánto tiempo se le responde a un interesado nuevo?", k: "one", r: true, o: ["En menos de una hora", "El mismo día", "1 a 2 días", "Más de 2 días", "No se mide"] },
      { id: "datos", t: "¿Qué datos piden en el primer contacto?", h: "Marque todos los que apliquen.", k: "many", r: true, x: true, o: ["Factura de energía", "Consumo mensual (kWh)", "Tipo de cliente (residencial, comercial, industrial)", "Dirección o ubicación", "Tipo de techo o terreno", "Presupuesto aproximado", "Para cuándo lo quiere", "Cómo se enteró de nosotros"] },
      { id: "perdidos", t: "¿Con qué frecuencia se queda un interesado sin seguimiento?", k: "one", r: true, o: ["Casi nunca", "A veces", "Con frecuencia", "No sabríamos decir"] },
    ],
  },
  {
    t: "Prospectos y oportunidades",
    d: "Cómo deciden a quién dedicarle tiempo y cómo avanza la venta.",
    q: [
      { id: "tipocliente", t: "¿Qué tipo de cliente predomina en proyectos solares?", k: "one", r: true, o: ["Residencial", "Comercial (tiendas, oficinas, hoteles)", "Industrial o zona franca", "Agrícola", "Mezcla sin predominio claro"] },
      { id: "califica", t: "¿Cómo deciden si un interesado vale la pena?", h: "Marque todas las que apliquen.", k: "many", r: true, x: true, o: ["Por el monto de su factura de energía", "Por el tamaño del proyecto (kWp)", "Si tiene techo o terreno propio", "Si tiene presupuesto o financiamiento", "Si quien habla es quien decide", "No hay un criterio definido"] },
      { id: "etapas", t: "¿Tienen definidas las etapas de una venta?", h: "Ej.: nuevo, contactado, visita, propuesta, negociación, ganado/perdido.", k: "one", r: true, o: ["Sí, y se usan en un sistema", "Sí, pero solo en Excel o en la cabeza", "No están definidas"] },
      { id: "vendedores", t: "¿Quién vende?", k: "one", r: true, x: true, o: ["Principalmente el CEO", "1 o 2 personas", "Un equipo de 3 a 5", "Más de 5 personas", "Incluye vendedores externos o comisionistas"] },
      { id: "ciclo", t: "Desde el primer contacto hasta que el cliente aprueba, ¿cuánto se tarda?", k: "one", r: true, o: ["Menos de 2 semanas", "2 a 8 semanas", "2 a 6 meses", "Más de 6 meses"] },
      { id: "cierre", t: "De cada 10 propuestas enviadas, ¿cuántas se ganan?", k: "one", r: true, o: ["1 o menos", "2 a 3", "4 a 5", "Más de 5", "No se mide"] },
    ],
  },
  {
    t: "Visita técnica, propuesta y cierre",
    d: "Etapa 1 de su diagrama: del levantamiento en sitio a la aprobación del cliente.",
    q: [
      { id: "visitaquien", t: "¿Quién hace la visita técnica?", k: "one", r: true, x: true, o: ["El mismo vendedor", "Un ingeniero o técnico de Green Box", "Un subcontratista", "Depende del proyecto"] },
      { id: "levanta", t: "¿Qué se levanta en la visita?", h: "Marque todos los que apliquen.", k: "many", r: true, x: true, o: ["Fotos del techo y del área", "Vuelo con dron", "Medidas y orientación del techo", "Sombras", "Tablero y acometida eléctrica", "Ubicación del inversor y recorrido de cables", "Firma o visto bueno del cliente"] },
      { id: "tpropuesta", t: "Después de la visita, ¿cuánto tarda la propuesta?", k: "one", r: true, o: ["1 a 2 días", "3 a 5 días", "1 a 2 semanas", "Más de 2 semanas"] },
      { id: "propuesta", t: "¿Cómo se prepara y entrega la propuesta?", h: "Marque todas las que apliquen.", k: "many", r: true, x: true, o: ["Plantilla en Word o PowerPoint", "Excel", "Cotización de ADM Cloud", "Se envía en PDF por correo o WhatsApp", "Se presenta en reunión", "Se hacen varias versiones hasta cerrar"] },
      { id: "aprueba", t: "¿Cómo aprueba formalmente el cliente?", k: "one", r: true, x: true, o: ["Firma un contrato en papel", "Firma digital", "Acepta por correo", "Acepta por WhatsApp", "Con el pago del anticipo"] },
    ],
  },
  {
    t: "Permisos y compra de materiales",
    d: "Etapas 2 y 3 de su diagrama: expediente ante la EDE y cotización y compra de materiales.",
    q: [
      { id: "edequien", t: "¿Quién prepara y deposita el expediente ante la EDE?", k: "one", r: true, x: true, o: ["Green Box lo hace todo", "Green Box lo prepara y el cliente lo firma y deposita", "El cliente lo gestiona con nuestra guía", "Depende del cliente"] },
      { id: "edetiempo", t: "¿Cuánto suele tardar la aprobación de la EDE?", k: "one", r: true, o: ["Menos de 2 semanas", "2 a 4 semanas", "1 a 3 meses", "Más de 3 meses", "Varía mucho según la EDE"] },
      { id: "edesigue", t: "¿Cómo dan seguimiento al estado del permiso?", h: "Marque todas las que apliquen.", k: "many", r: true, x: true, o: ["Llamadas o visitas a la EDE", "El cliente nos avisa", "Portal o correo de la EDE", "Lista o Excel de permisos en trámite", "No hay seguimiento formal"] },
      { id: "compracuando", t: "¿Cuándo se compran los materiales de un proyecto?", k: "one", r: true, x: true, o: ["Al aprobar el cliente, sin esperar la EDE", "Después de la aprobación de la EDE", "Al recibir el anticipo", "Tenemos inventario propio y reponemos", "Depende del proyecto"] },
      { id: "compracotiza", t: "¿Cómo cotizan y compran materiales (paneles, inversores, estructura, cableado, etc.)?", h: "Marque todas las que apliquen.", k: "many", r: true, x: true, o: ["Proveedores fijos, sin cotizar cada vez", "Se piden 2 o más cotizaciones por compra", "Importamos paneles o inversores directamente", "La orden de compra se hace en ADM Cloud", "Se compra por WhatsApp o correo sin orden formal"] },
    ],
  },
  {
    t: "Instalación y seguimiento a instaladores",
    d: "Desde que se compran los materiales hasta que el sistema está montado.",
    q: [
      { id: "instala", t: "¿Quién hace las instalaciones?", k: "one", r: true, o: ["Cuadrillas propias", "Subcontratistas", "Mixto"] },
      { id: "asigna", t: "¿Cómo se asigna y comunica el trabajo a la cuadrilla?", h: "Marque todas las que apliquen.", k: "many", r: true, x: true, o: ["Grupo o mensaje de WhatsApp", "Llamada", "Orden de trabajo impresa", "Correo", "En un sistema o app"] },
      { id: "avance", t: "¿Cómo reportan los instaladores el avance diario?", h: "Marque todas las que apliquen.", k: "many", r: true, x: true, o: ["Fotos por WhatsApp", "Llamadas", "Visita de un supervisor", "Formulario o checklist", "No se reporta de forma regular"] },
      { id: "materiales", t: "¿Cómo controlan los materiales que salen a cada obra?", k: "one", r: true, x: true, o: ["Inventario de ADM Cloud por proyecto", "Lista en Excel", "Conduce o nota de entrega en papel", "No se controla por obra"] },
      { id: "retrasos", t: "¿Qué retrasa más las instalaciones?", h: "Marque hasta 3.", k: "many", max: 3, r: true, x: true, o: ["Llegada de materiales", "Permisos de la EDE", "Disponibilidad de cuadrillas", "Cambios pedidos por el cliente", "Clima", "Pagos pendientes del cliente"] },
    ],
  },
  {
    t: "Inspección e interconexión con la EDE",
    d: "Etapa 5 de su diagrama: de la obra terminada al sistema en funcionamiento.",
    q: [
      { id: "inspcoord", t: "¿Quién coordina la inspección de la EDE?", k: "one", r: true, x: true, o: ["Green Box", "El cliente", "Ambos, según el caso"] },
      { id: "medidor", t: "Desde que termina la obra hasta que la EDE instala el medidor bidireccional, ¿cuánto pasa?", k: "one", r: true, o: ["Menos de 2 semanas", "2 a 4 semanas", "1 a 3 meses", "Más de 3 meses"] },
      { id: "hitos", t: "¿Cómo se entera el cliente de cada hito (permiso, compra, obra, inspección, medidor)?", k: "one", r: true, x: true, o: ["Le avisamos en cada hito", "Solo cuando él pregunta", "Solo al inicio y al final", "Reunión o informe periódico"] },
    ],
  },
  {
    t: "Aceptación y después de la venta",
    d: "Cierre del proyecto con el cliente.",
    q: [
      { id: "acepta", t: "¿Cómo se formaliza que el cliente recibe la instalación?", k: "one", r: true, x: true, o: ["Acta de entrega firmada", "Correo de conformidad", "Mensaje de WhatsApp", "No se formaliza"] },
      { id: "postventa", t: "Después de entregar, ¿qué seguimiento se le da?", h: "Marque todas las que apliquen.", k: "many", r: true, x: true, o: ["Monitoreo remoto de la producción", "Mantenimientos programados", "Revisión de la factura de energía posterior", "Se pide un referido o testimonio", "Ninguno, salvo que el cliente llame"] },
    ],
  },
  {
    t: "Prioridades",
    d: "Lo que más pesa en la decisión.",
    q: [
      { id: "prioridad", t: "Si solo pudieran resolver una cosa este año, ¿cuál sería?", k: "one", r: true, x: true, o: ["No perder interesados ni seguimientos", "Propuestas más rápidas", "Ver todas las ventas y su etapa en un tablero", "Controlar instalaciones y cuadrillas", "Rentabilidad por proyecto", "Que el cliente vea el avance de su proyecto"] },
      { id: "celular", t: "¿Qué tan importante es usarlo desde el celular (vendedores e instaladores)?", k: "one", r: true, o: ["Crítico", "Deseable", "Poco importante"] },
      { id: "adm", t: "Sobre ADM Cloud, ¿qué frase los describe mejor?", k: "one", r: true, o: ["La contabilidad y facturación se quedan en ADM Cloud", "Cambiaríamos si hay una opción claramente mejor", "Ya queremos salir de ADM Cloud", "No tenemos una posición"] },
      { id: "plazo", t: "¿Para cuándo necesitan una solución funcionando?", k: "one", r: true, o: ["En menos de 1 mes", "1 a 3 meses", "3 a 6 meses", "Sin fecha definida"] },
    ],
  },
];

export const ALL = SECTIONS.flatMap((s) => s.q);
