const HORAS = [
  "07:00",
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
  "22:00",
];

let fb;
let nombreUsuario;
let idUsuario; // Para la base de datos (UID)
let fechaActual = new Date();
let diaSeleccionado = null;
let horasSeleccionadas = new Set();
let datosCalendario = {};

// ── Init Firebase ─────────────────────────────────────────
function init() {
  fb = window._fb;
  const user = window._currentUser;

  // Guardamos el UID para la lógica de datos
  idUsuario = user.uid;

  // Guardamos el nombre o email solo para mostrar en el HTML
  nombreUsuario = user.displayName || user.email;

  document.getElementById("saludo").textContent = `Hola, ${nombreUsuario}`;

  fb.onValue(fb.ref(fb.db, "calendario"), (snapshot) => {
    datosCalendario = snapshot.val() || {};
    renderCalendario();
  });
}

if (window._firebaseReady) init();
else document.addEventListener("firebaseReady", init, { once: true });

// ── Helpers ───────────────────────────────────────────────
function clave(anio, mes, dia) {
  return `${anio}-${String(mes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

function horasDeOtros(fechaClave) {
  const dia = datosCalendario[fechaClave] || {};
  const set = new Set();
  Object.entries(dia).forEach(([userKey, horas]) => {
    // Comparamos con idUsuario en lugar de nombreUsuario
    if (userKey !== idUsuario && Array.isArray(horas)) {
      horas.forEach((h) => set.add(h));
    }
  });
  return set;
}

function horasMias(fechaClave) {
  const dia = datosCalendario[fechaClave] || {};
  // Buscamos por idUsuario
  return new Set(Array.isArray(dia[idUsuario]) ? dia[idUsuario] : []);
}

function hayOcupacion(fechaClave) {
  const dia = datosCalendario[fechaClave] || {};
  const otros = Object.keys(dia).some(
    (u) => u !== idUsuario && (dia[u] || []).length > 0,
  );
  const yo = (dia[idUsuario] || []).length > 0;
  return { otros, yo };
}

// ── Render calendario ─────────────────────────────────────
function renderCalendario() {
  const grid = document.getElementById("calGrid");
  const titulo = document.getElementById("mesAnio");
  grid.innerHTML = "";

  const anio = fechaActual.getFullYear();
  const mes = fechaActual.getMonth();
  const hoy = new Date();

  titulo.textContent = new Date(anio, mes, 1).toLocaleDateString("es-ES", {
    month: "long",
    year: "numeric",
  });

  let primerDia = new Date(anio, mes, 1).getDay();
  primerDia = primerDia === 0 ? 6 : primerDia - 1;
  const diasEnMes = new Date(anio, mes + 1, 0).getDate();

  for (let i = 0; i < primerDia; i++) {
    const v = document.createElement("div");
    v.classList.add("cal-dia", "vacio");
    grid.appendChild(v);
  }

  for (let d = 1; d <= diasEnMes; d++) {
    const celda = document.createElement("div");
    celda.classList.add("cal-dia");

    if (
      d === hoy.getDate() &&
      mes === hoy.getMonth() &&
      anio === hoy.getFullYear()
    )
      celda.classList.add("hoy");

    const num = document.createElement("span");
    num.classList.add("cal-num");
    num.textContent = d;
    celda.appendChild(num);

    const fechaClave = clave(anio, mes, d);
    const { otros, yo } = hayOcupacion(fechaClave);

    if (otros && yo) {
      celda.classList.add("ocupado-ambos");
      const b = document.createElement("div");
      b.classList.add("cal-barra", "barra-oro");
      celda.appendChild(b);
    } else if (yo) {
      celda.classList.add("ocupado-yo");
      const b = document.createElement("div");
      b.classList.add("cal-barra", "barra-verde");
      celda.appendChild(b);
    } else if (otros) {
      celda.classList.add("ocupado-otro");
      const b = document.createElement("div");
      b.classList.add("cal-barra", "barra-rojo");
      celda.appendChild(b);
    }

    celda.addEventListener("click", () => abrirModal(anio, mes, d));
    grid.appendChild(celda);
  }
}

// ── Modal ─────────────────────────────────────────────────
function abrirModal(anio, mes, dia) {
  diaSeleccionado = clave(anio, mes, dia);
  horasSeleccionadas = horasMias(diaSeleccionado);

  document.getElementById("modalFecha").textContent = new Date(
    anio,
    mes,
    dia,
  ).toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  renderHoras();
  document.getElementById("modalOverlay").classList.add("activo");
}

function cerrarModal() {
  document.getElementById("modalOverlay").classList.remove("activo");
  diaSeleccionado = null;
}

function renderHoras() {
  const grid = document.getElementById("horasGrid");
  grid.innerHTML = "";
  const otros = horasDeOtros(diaSeleccionado);

  HORAS.forEach((hora) => {
    const btn = document.createElement("button");
    btn.classList.add("hora-btn");
    btn.textContent = hora;
    if (horasSeleccionadas.has(hora)) btn.classList.add("seleccionado");
    if (otros.has(hora)) btn.classList.add("ocupado-otro");

    btn.addEventListener("click", () => {
      if (horasSeleccionadas.has(hora)) horasSeleccionadas.delete(hora);
      else horasSeleccionadas.add(hora);
      renderHoras();
    });
    grid.appendChild(btn);
  });
}

// ── Guardar ───────────────────────────────────────────────
document.getElementById("btnGuardar").addEventListener("click", async () => {
  if (!diaSeleccionado || !fb) return;
  const horasArray = Array.from(horasSeleccionadas).sort();
  try {
    await fb.set(
      fb.ref(fb.db, `calendario/${diaSeleccionado}/${nombreUsuario}`),
      horasArray.length > 0 ? horasArray : null,
    );
    cerrarModal();
  } catch (err) {
    alert("Error al guardar: " + err.message);
  }
});

// ── Navegación ────────────────────────────────────────────
document.getElementById("btnAnterior").addEventListener("click", () => {
  fechaActual = new Date(
    fechaActual.getFullYear(),
    fechaActual.getMonth() - 1,
    1,
  );
  renderCalendario();
});
document.getElementById("btnSiguiente").addEventListener("click", () => {
  fechaActual = new Date(
    fechaActual.getFullYear(),
    fechaActual.getMonth() + 1,
    1,
  );
  renderCalendario();
});
document.getElementById("btnCerrar").addEventListener("click", cerrarModal);
document.getElementById("btnVolver").addEventListener("click", () => {
  window.location.href = "home.html";
});
