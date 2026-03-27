let fb;
let ejerciciosDisponibles = {};
let entrenosData = {};
let entrenoActivo = null;

function init() {
  fb = window._fb;

  // Escuchar ejercicios en tiempo real
  fb.onValue(fb.ref(fb.db, "ejercicios"), (snap) => {
    ejerciciosDisponibles = snap.val() || {};
  });

  // Escuchar entrenamientos en tiempo real
  fb.onValue(fb.ref(fb.db, "entrenamientos"), (snap) => {
    entrenosData = snap.val() || {};
    renderEntrenamientos();
  });
}

if (window._firebaseReady) init();
else document.addEventListener("firebaseReady", init, { once: true });

// ── Crear entrenamiento ───────────────────────────────────
document.getElementById("formEntreno").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nombre = document.getElementById("nombreEntreno").value.trim();
  if (!nombre) return;
  await fb.push(fb.ref(fb.db, "entrenamientos"), { nombre, series: {} });
  document.getElementById("nombreEntreno").value = "";
});

// ── Render entrenamientos ─────────────────────────────────
function renderEntrenamientos() {
  const lista = document.getElementById("listaEntrenamientos");
  lista.innerHTML = "";
  const entries = Object.entries(entrenosData);

  if (entries.length === 0) {
    lista.innerHTML = `<p style="text-align:center;color:rgba(255,255,255,0.5);margin-top:1rem;">No hay entrenamientos. ¡Crea el primero!</p>`;
    return;
  }

  entries.forEach(([id, entreno]) => {
    const card = document.createElement("div");
    card.className = "entreno-card";

    const series = entreno.series ? Object.values(entreno.series) : [];

    card.innerHTML = `
      <div class="entreno-header">
        <h3>${entreno.nombre}</h3>
        <div class="entreno-acciones">
          <button class="btn-chulo" onclick="abrirModal('${id}')">✏️ Editar</button>
          <button class="btn-chulo" onclick="borrarEntreno('${id}')">🗑️</button>
        </div>
      </div>
      ${series.length > 0 ? `
        <table class="series-tabla">
          <thead><tr><th>Ejercicio</th><th>Series</th><th>Reps</th><th>Descanso</th></tr></thead>
          <tbody>
            ${series.map(s => `
              <tr>
                <td>${s.ejercicio}</td>
                <td>${s.series}</td>
                <td>${s.reps}</td>
                <td>${s.descanso}s</td>
              </tr>`).join("")}
          </tbody>
        </table>` : `<p class="entreno-vacio">Sin ejercicios. Pulsa Editar para añadir.</p>`}
    `;
    lista.appendChild(card);
  });
}

// ── Modal ─────────────────────────────────────────────────
function abrirModal(id) {
  entrenoActivo = id;
  const entreno = entrenosData[id];
  document.getElementById("modalTitulo").textContent = entreno.nombre;

  // Cargar select con ejercicios disponibles
  const select = document.getElementById("selectEjercicio");
  select.innerHTML = "";
  const ejEntries = Object.values(ejerciciosDisponibles);
  if (ejEntries.length === 0) {
    select.innerHTML = `<option disabled selected>⚠️ No hay ejercicios creados</option>`;
  } else {
    ejEntries.forEach(ej => {
      const opt = document.createElement("option");
      opt.value = ej.nombre;
      opt.textContent = ej.nombre;
      select.appendChild(opt);
    });
  }

  renderSeriesModal();
  document.getElementById("modalOverlay").classList.add("activo");
}

function cerrarModal() {
  document.getElementById("modalOverlay").classList.remove("activo");
  entrenoActivo = null;
}

function renderSeriesModal() {
  const lista = document.getElementById("seriesLista");
  lista.innerHTML = "";
  const entreno = entrenosData[entrenoActivo];
  if (!entreno) return;

  const series = entreno.series ? Object.entries(entreno.series) : [];

  if (series.length === 0) {
    lista.innerHTML = `<p style="color:rgba(255,255,255,0.45);text-align:center;font-size:0.85rem;">Sin ejercicios todavía.</p>`;
    return;
  }

  series.forEach(([sid, s]) => {
    const item = document.createElement("div");
    item.className = "serie-item";
    item.innerHTML = `
      <span><strong>${s.ejercicio}</strong> — ${s.series} × ${s.reps} reps · ${s.descanso}s</span>
      <button onclick="borrarSerie('${sid}')">✕</button>
    `;
    lista.appendChild(item);
  });
}

// ── Añadir serie ──────────────────────────────────────────
document.getElementById("btnAddSerie").addEventListener("click", async () => {
  const select   = document.getElementById("selectEjercicio");
  const series   = parseInt(document.getElementById("inputSeries").value) || 3;
  const reps     = parseInt(document.getElementById("inputReps").value) || 10;
  const descanso = parseInt(document.getElementById("inputDescanso").value) || 60;

  if (!select.value || !entrenoActivo) return;

  await fb.push(fb.ref(fb.db, `entrenamientos/${entrenoActivo}/series`), {
    ejercicio: select.value, series, reps, descanso
  });
});

// ── Borrar serie ──────────────────────────────────────────
async function borrarSerie(sid) {
  await fb.remove(fb.ref(fb.db, `entrenamientos/${entrenoActivo}/series/${sid}`));
}

// ── Borrar entrenamiento ──────────────────────────────────
async function borrarEntreno(id) {
  if (!confirm("¿Eliminar este entrenamiento?")) return;
  await fb.remove(fb.ref(fb.db, `entrenamientos/${id}`));
}

// ── Eventos ───────────────────────────────────────────────
document.getElementById("btnCerrarModal").addEventListener("click", cerrarModal);
document.getElementById("btnVolver").addEventListener("click", () => {
  window.location.href = "home.html";
});
