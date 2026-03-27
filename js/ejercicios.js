let fb;
const lista = document.getElementById("listaEjercicios");

function init() {
  fb = window._fb;
  fb.onValue(fb.ref(fb.db, "ejercicios"), (snapshot) => {
    const data = snapshot.val() || {};
    renderEjercicios(data);
  });
}

if (window._firebaseReady) init();
else document.addEventListener("firebaseReady", init, { once: true });

// ── Crear ─────────────────────────────────────────────────
document.getElementById("formEjercicio").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nombre = document.getElementById("nombreEjercicio").value.trim();
  if (!nombre) return;
  await fb.push(fb.ref(fb.db, "ejercicios"), { nombre });
  document.getElementById("nombreEjercicio").value = "";
});

// ── Render ────────────────────────────────────────────────
function renderEjercicios(data) {
  lista.innerHTML = "";
  const entries = Object.entries(data);

  if (entries.length === 0) {
    lista.innerHTML = `<p style="text-align:center;color:rgba(255,255,255,0.5);margin-top:1rem;">No hay ejercicios. ¡Crea el primero!</p>`;
    return;
  }

  entries.forEach(([id, ej]) => {
    const div = document.createElement("div");
    div.className = "ejercicio";
    div.innerHTML = `
      <h2>${ej.nombre}</h2>
      <div class="acciones">
        <button class="btn-chulo" onclick="renombrar('${id}', '${ej.nombre}')">Renombrar</button>
        <button class="btn-chulo" onclick="borrar('${id}')">Eliminar</button>
      </div>
    `;
    lista.appendChild(div);
  });
}

// ── Renombrar ─────────────────────────────────────────────
async function renombrar(id, nombreActual) {
  const nuevo = prompt("Nuevo nombre del ejercicio:", nombreActual);
  if (!nuevo || !nuevo.trim()) return;
  await fb.set(fb.ref(fb.db, `ejercicios/${id}/nombre`), nuevo.trim());
}

// ── Borrar ────────────────────────────────────────────────
async function borrar(id) {
  if (!confirm("¿Eliminar ejercicio?")) return;
  await fb.remove(fb.ref(fb.db, `ejercicios/${id}`));
}

document.getElementById("btnVolver").addEventListener("click", () => {
  window.location.href = "home.html";
});
