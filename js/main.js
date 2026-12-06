document.addEventListener("DOMContentLoaded", () => {
  const boton = document.querySelector(".menu-boton");
  const menu = document.getElementById("menu-principal");
  if (boton && menu) {
    boton.addEventListener("click", () => {
      const abierto = menu.classList.toggle("menu--abierto");
      boton.setAttribute("aria-expanded", String(abierto));
      boton.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
    });
  }
  const anio = document.getElementById("anio");
  if (anio) anio.textContent = new Date().getFullYear();
});
