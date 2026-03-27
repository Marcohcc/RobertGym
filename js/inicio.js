// ── Cambio de tabs ────────────────────────────────────────
function mostrarTab(tab) {
  const esLogin = tab === "login";
  document.getElementById("formLogin").classList.toggle("oculto", !esLogin);
  document.getElementById("formRegistro").classList.toggle("oculto", esLogin);
  document.getElementById("tabLogin").classList.toggle("activo", esLogin);
  document.getElementById("tabReg").classList.toggle("activo", !esLogin);
}

// ── Login ─────────────────────────────────────────────────
document.getElementById("formLogin").addEventListener("submit", async (e) => {
  e.preventDefault();
  const errorEl = document.getElementById("loginError");
  errorEl.textContent = "";

  const a = window._auth;
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  try {
    await a.signInWithEmailAndPassword(a.auth, email, password);
    window.location.href = "html/home.html";
  } catch (err) {
    errorEl.textContent = traducirError(err.code);
  }
});

// ── Registro ──────────────────────────────────────────────
document
  .getElementById("formRegistro")
  .addEventListener("submit", async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById("regError");
    errorEl.textContent = "";

    const a = window._auth; // Aquí debe venir updateProfile desde el script inicial
    const nombre = document.getElementById("regNombre").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPassword").value;

    try {
      // 1. Creamos el usuario
      const cred = await a.createUserWithEmailAndPassword(
        a.auth,
        email,
        password,
      );

      // 2. IMPORTANTE: Guardamos el nombre en el perfil de Firebase
      // Si 'a.updateProfile' es undefined, aquí es donde falla
      await a.updateProfile(cred.user, {
        displayName: nombre,
      });

      // 3. Forzamos la actualización de los datos locales
      await cred.user.reload();

      // 4. Saltamos a home
      window.location.href = "html/home.html";
    } catch (err) {
      console.error("Error en registro:", err);
      errorEl.textContent = traducirError(err.code);
    }
  });

// ── Traducción de errores de Firebase ────────────────────
function traducirError(code) {
  const errores = {
    "auth/invalid-email": "El correo no es válido.",
    "auth/user-not-found": "No existe una cuenta con ese correo.",
    "auth/wrong-password": "Contraseña incorrecta.",
    "auth/email-already-in-use": "Ese correo ya está registrado.",
    "auth/weak-password": "La contraseña debe tener al menos 6 caracteres.",
    "auth/too-many-requests": "Demasiados intentos. Espera un momento.",
    "auth/invalid-credential": "Correo o contraseña incorrectos.",
  };
  return errores[code] || "Error inesperado. Inténtalo de nuevo.";
}
