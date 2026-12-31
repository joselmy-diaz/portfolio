// La barra se esconde al bajar con onwheel, que en el navegador solo llega con la rueda y el panel táctil.
// Esto le cuenta también lo que se mueve con el dedo, el teclado, la barra de desplazamiento o un enlace.
const places = new WeakMap();
let turned = 0;   // la última vez que se movió la rueda de verdad: entonces no hace falta

addEventListener("wheel", (e) => { if (e.isTrusted) turned = performance.now(); }, { capture: true, passive: true });
addEventListener("scroll", ({ target: el }) => {
    if (!el.matches?.(".trama-root .s")) return;
    // Sin el rebote del iPhone en los extremos.
    const now = Math.max(0, Math.min(el.scrollTop, el.scrollHeight - el.clientHeight)), before = places.get(el) ?? 0;
    if (performance.now() - turned < 400) { places.set(el, now); return; }
    if (Math.abs(now - before) < 34 && (now > 0 || before === 0)) return;   // menos no cuenta: un dedo que tiembla
    places.set(el, now);
    el.dispatchEvent(new WheelEvent("wheel", { deltaY: Math.sign(now - before) * 100, bubbles: true }));
}, { capture: true, passive: true });
