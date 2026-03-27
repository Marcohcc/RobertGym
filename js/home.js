document.addEventListener("authReady", () => {
  const a = window._auth;

  document
    .getElementById("btnCerrarSesion")
    .addEventListener("click", async () => {
      await a.signOut(a.auth);
      window.location.href = "../index.html";
    });

  document
    .getElementById("eliminarCuenta")
    .addEventListener("click", async () => {
      const confirmar = confirm(
        "⚠️ Esta acción eliminará tu cuenta permanentemente.\n¿Seguro que quieres continuar?",
      );
      if (!confirmar) return;
      try {
        await a.deleteUser(window._currentUser);
        window.location.href = "../index.html";
      } catch (err) {
        if (err.code === "auth/requires-recent-login") {
          alert(
            "Por seguridad, cierra sesión y vuelve a entrar antes de eliminar la cuenta.",
          );
        } else {
          alert("Error al eliminar la cuenta: " + err.message);
        }
      }
    });
});

document.getElementById("btnEntrenamientos").addEventListener("click", () => {
  window.location.href = "entrenamientos.html";
});
document.getElementById("btnEjercicios").addEventListener("click", () => {
  window.location.href = "ejercicios.html";
});
document.getElementById("btnCalendario").addEventListener("click", () => {
  window.location.href = "calendario.html";
});
