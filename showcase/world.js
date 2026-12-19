const stage = document.querySelector("main"),
  scene = new T.Scene(),
  camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 120);
let renderer;
try {
  renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: false,
  });
  renderer.setPixelRatio(
    Math.min(
      1.5,
      devicePixelRatio,
      Math.sqrt(2350000 / (innerWidth * innerHeight)),
    ),
  );
  stage.prepend(renderer.domElement);
} catch {
  stage.classList.add("still");
}
const light = new T.DirectionalLight(0xffefd7, 2.4);
light.position.set(-5, 9, 5);
scene.add(light, new T.HemisphereLight(0xfafaff, 0xccaacc, 1.8));
const rim = new T.DirectionalLight(0xe4f6ff, 2);
rim.position.set(3, 3, -4);
scene.add(rim);
function add(parent, obj, x = 0, y = 0, z = 0) {
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
function group(...a) {
  return add(a.shift(), new T.Group(), ...a);
}
function mesh(p, g, c, ...a) {
  return add(
    p,
    new T.Mesh(g, c.isMaterial ? c : new T.MeshStandardMaterial({ color: c })),
    ...a,
  );
}
function box(p, c, w, h, d, ...a) {
  return mesh(p, new T.BoxGeometry(w, h, d), c, ...a);
}
function cyl(p, c, r, b, h, x, y, z, n = 32) {
  return mesh(p, new T.CylinderGeometry(r, b, h, n), c, x, y, z);
}
function ball(p, c, r, ...a) {
  return mesh(p, new T.SphereGeometry(r, 36, 24), c, ...a);
}
function run(size, update) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function resize() {
    let w = stage.clientWidth,
      h = stage.clientHeight;
    renderer?.setSize(w, h);
    size(w, h);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();
  let last = 0,
    elapsed = 0,
    slow = 0,
    samples = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    if (
      stage.getBoundingClientRect().bottom < 0 ||
      stage.getBoundingClientRect().top > innerHeight
    )
      return;
    // Reduce fill rate on slower devices, measuring consecutive visible frames.
    if (renderer && last && t - last < 500) {
      if (t - last > 32) slow++;
      if (++samples === 40) {
        if (slow > 27 && renderer.getPixelRatio() > 0.76)
          renderer.setPixelRatio(
            Math.max(0.75, renderer.getPixelRatio() * 0.78),
          );
        slow = samples = 0;
      }
    }
    const ease = reduced ? 1 : 1 - Math.exp(-(t - last) / 150);
    const dt = reduced ? 0 : Math.min((t - last) / 1000, 0.055);
    elapsed += dt;
    last = t;
    update(elapsed, ease, dt);
    renderer?.render(scene, camera);
  }
  requestAnimationFrame(frame);
}
