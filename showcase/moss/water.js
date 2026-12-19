const trail = [...document.querySelectorAll("#route button")];
trail.forEach(
  (b, i) =>
    (b.onclick = () => {
      trail.forEach((c) => c.setAttribute("aria-pressed", c === b));
      document.querySelector(".wood").style.backgroundPosition =
        "center " + [45, 66, 95][i] + "%";
      walk.textContent = [
        "От крыльца сверните к старой сосне. Здесь начинается кольцевая тропа с белыми метками на стволах. На весь путь хватит сорока минут.",
        "У ручья пройдите по мостику из лиственницы. За поворотом есть скамья среди папоротников. Если посидеть тихо, услышите дятла.",
        "На последнем повороте лес расступается. Отсюда видны крыша дома и причал. Вернуться можно вдоль берега.",
      ][i];
    }),
);
trail[0].click();
steam.onclick = () => {
  spa.value = "3500";
  calc();
  location.hash = "stay";
};
const cycle = [...document.querySelectorAll(".times button")],
  sky = ["#547f93", "#a45656", "#07172c"],
  water = ["#326779", "#744945", "#112838"];
let hour = 0;
cycle.forEach(
  (b, i) =>
    (b.onclick = () => {
      hour = i;
      cycle.forEach((c) => c.setAttribute("aria-pressed", c === b));
      stage.dataset.time = i;
      timecopy.textContent = [
        "Вёсла лежат под навесом. В восемь утра с воды поднимается туман, и сосны на дальнем берегу будто парят.",
        "Проведите последние полчаса до темноты у причала. Свет за дальним мысом тянется до самого борта лодки.",
        "После заката на берегу загораются светлячки. Можно погасить фонарь и смотреть, как их огоньки отражаются в воде.",
      ][i];
    }),
);
cycle[0].click();
const tex = new T.TextureLoader().load(reflection);
const params = {
  photo: { value: tex },
  time: { value: 0 },
  ratio: { value: 1 },
  hit: { value: new T.Vector3(-3, -3, -9) },
  sunset: { value: 0 },
  night: { value: 0 },
};
const material = new T.ShaderMaterial({
  uniforms: params,
  vertexShader: `varying vec2 v;uniform float time;
void main(){v=uv;vec3 p=position;p.z=.012*sin(uv.y*310.+time+sin(uv.x*25.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:
    `varying vec2 v;uniform sampler2D photo;uniform float time,night,sunset,ratio;uniform vec3 hit;
void main(){
vec2 s=vec2(min(1.,ratio/1.777),min(1.,1.777/ratio));
vec2 p=(v-.5)*s+.5;
float w=smoothstep(.435,.32,p.y)*smoothstep(.02,.135,p.y)*smoothstep(.035,.22,min(p.x,1.-p.x));
float wave=sin(p.y*494.+time*2.+3.*sin(21.*p.x+time))+.48*sin(p.y*1012.-time*2.7+sin(63.*p.x-time));
float age=time-hit.z;vec2 d=(v-hit.xy)*vec2(ratio,.5);float r=length(d);
float ring=sin(187.*r-11.*age)*exp(-25.*abs(r-age*.115))*max(0.,1.-age*.37);
p.y+=w*(.0028*wave+.024*ring);p.x+=.0018*w*sin(p.y*340.+time);
float wind=smoothstep(.69,.94,p.y);p.x+=wind*.0035*sin(time*1.25+p.y*14.+sin(p.x*30.));
vec3 c=texture2D(photo,p).rgb;
c=mix(c*vec3(.88,1.,1.11),c*vec3(1.19,.88,.72),sunset);
c=mix(c,vec3(.025,.056,.12)+c*vec3(.16,.29,.49),night);
c+=w*(max(0.,ring)*.26+.021*wave);
gl_FragColor=vec4(c,1.);}`.replace(
      "smoothstep(.435,.32,p.y)",
      "(1.-smoothstep(.32,.435,p.y))",
    ),
});
camera.position.z = 4;
mesh(scene, new T.PlaneGeometry(2, 2, 64, 96), material);
let now = 0;
stage.onpointerdown = (e) => {
  if (e.target.closest("button")) return;
  let r = stage.getBoundingClientRect();
  params.hit.value.set(
    (e.clientX - r.left) / r.width,
    Math.min(0.38, 1 - (e.clientY - r.top) / r.height),
    now,
  );
};
const sparks = Array.from({ length: 42 }, (_, i) =>
  mesh(
    scene,
    new T.IcosahedronGeometry(0.004),
    new T.MeshBasicMaterial({
      color: i % 2 ? 0xffe98a : 0xfffce0,
      transparent: true,
    }),
  ),
);
run(
  (w, h) => {
    params.ratio.value = w / h;
    Object.assign(camera, { top: 1, bottom: -1, left: -1, right: 1 });
  },
  (t, k) => {
    now = t;
    params.time.value = t;
    for (const [key, n] of [
      ["night", 2],
      ["sunset", 1],
    ])
      params[key].value +=
        ((hour === n ? 1 : 0) - params[key].value) * k * 0.32;
    sparks.forEach((s, i) => {
      s.position.set(
        0.9 * Math.sin(i * 1.2 + t * 0.18),
        -0.15 + 0.37 * Math.sin(i * 4.9 + t * 0.43),
        0.2 + Math.cos(i) * 0.07,
      );
      s.scale.x = 1 / params.ratio.value;
      s.material.opacity =
        (0.28 + 0.72 * params.night.value) *
        Math.pow(0.5 + 0.5 * Math.sin(i + t * 2), 2);
    });
  },
);
