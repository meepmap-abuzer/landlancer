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
      stage.style.background =
        "linear-gradient(" +
        sky[i] +
        "," +
        ["#f5d7ba", "#ffb365", "#314568"][i] +
        " 58%," +
        water[i] +
        ")";
      if (!renderer)
        stage.style.background =
          "linear-gradient(" + sky[i] + "aa,#0003),url(lake.webp) center/cover";
      timecopy.textContent = [
        "Вёсла лежат под навесом. В восемь утра с воды поднимается туман, и сосны на дальнем берегу будто парят.",
        "Проведите последние полчаса до темноты у причала. Свет за дальним мысом тянется до самого борта лодки.",
        "После заката на берегу загораются светлячки. Можно погасить фонарь и смотреть, как их огоньки отражаются в воде.",
      ][i];
    }),
);
cycle[0].click();
const uniforms = {
  clockTime: { value: 0 },
  darkness: { value: 0 },
  tint: { value: new T.Color(water[0]) },
  sunX: { value: 0 },
};
const lake = mesh(
  scene,
  new T.PlaneGeometry(90, 80, 120, 105),
  new T.ShaderMaterial({
    uniforms,
    vertexShader: `varying vec3 pos;
void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
    fragmentShader: `varying vec3 pos;uniform float clockTime,sunX,darkness;uniform vec3 tint;
float hash(vec2 p){return fract(sin(dot(mod(p,1000.),vec2(23.17,78.91)))*5843.71);}
float noise(vec2 p){
 vec2 f=fract(p);p=floor(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+vec2(1)),f.x),f.y);}
void main(){
 vec2 uv=pos.xz*vec2(1.7,6.);
 float t=clockTime*.72;
 float a=noise(uv+vec2(t,t*.47))+.6*noise(uv*2.4-vec2(t*.3,t))+.3*noise(uv*6.+t);
 if(pos.z < -12.) discard;
 float depth=smoothstep(-10.,14.,pos.z);
 float shine=exp(-abs(pos.x-sunX+.45*sin(pos.z*2.)+.54*(a-.9))*.99);
 vec3 col=tint*(.48+a*.58)*(1.36-depth)+vec3(.11,.12,.1)*(1.-depth);
 col+=vec3(1.,.66,.25)*shine*(.22+1.8*smoothstep(1.07,1.39,a));
 col+=vec3(.19)*smoothstep(1.32,1.61,a);
 gl_FragColor=vec4(mix(col,col*vec3(.11,.18,.4),darkness),1.);
 #include <colorspace_fragment>
}`,
  }),
  0,
  0,
  1,
);
lake.rotation.x = -Math.PI / 2;
const attr = lake.geometry.attributes.position;
const sun = ball(
  scene,
  new T.MeshBasicMaterial({ color: 0xffe6af }),
  0.66,
  3,
  2,
  -12,
);
const boat = group(scene, 0, 0.15, 1);
for (let j = -1; j <= 1; j++) {
  const hull = mesh(
    boat,
    new T.SphereGeometry(1, 24, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    new T.MeshStandardMaterial({
      color: j === 1 ? 0x391c16 : 0xba542c,
      side: T.DoubleSide,
    }),
    0,
    j * 0.06,
    0,
  );
  hull.scale.set(1.63, 0.37, 0.53);
  box(boat, 0xd78e50, 0.22, 0.07, 0.87, j * 0.64, 0.09, 0);
}
for (let s of [-1, 1])
  box(boat, 0xd39456, 2.1, 0.07, 0.08, 0, 0.2, s * 0.26).rotation.y = s * 0.18;
for (let j = 0; j < 175; j++) {
  const x = (j - 87) * 0.41,
    z = -8 - Math.random() * 7,
    h = 0.55 + Math.random() * 0.92 + 0.32 * Math.cos(x * 0.69);
  cyl(scene, j % 2 ? 0x173b38 : 0x224743, 0, 0.8, h, x, h / 2 - 0.07, z, 6);
}
for (let s of [-1, 1])
  for (let j = 0; j < 11; j++) {
    let x = s * (7 + j * 0.4),
      z = 5 - j * 1.1;
    cyl(scene, 0x151f1b, 0.12, 0.17, 6, x, 3, z);
    for (let k = 0; k < 4; k++)
      cyl(scene, 0x12322a, 0, 1.35 - 0.16 * k, 3, x, 2 + k, z, 8);
  }
let bugs = Array.from({ length: 44 }, () =>
  mesh(
    scene,
    new T.IcosahedronGeometry(0.034),
    new T.MeshBasicMaterial({ color: 0xffef91 }),
  ),
);
const ripple = Array.from({ length: 4 }, () =>
  mesh(
    scene,
    new T.RingGeometry(0.98, 1, 80),
    new T.MeshBasicMaterial({
      color: 0xfdfad6,
      transparent: true,
      side: T.DoubleSide,
    }),
  ),
);
let click = -20,
  clock = 0,
  aim = 0;
stage.onpointermove = (e) => (aim = e.clientX / innerWidth - 0.5);
stage.onpointerdown = (e) => {
  if (e.target.tagName === "CANVAS") {
    click = clock;
    let v = new T.Vector3(
        (2 * e.clientX) / stage.clientWidth - 1,
        1 -
          (2 * (e.clientY - stage.getBoundingClientRect().top)) /
            stage.clientHeight,
        0,
      ).unproject(camera),
      d = camera.getWorldDirection(new T.Vector3());
    v.addScaledVector(d, -v.y / d.y);
    ripple.forEach((r) => r.position.set(v.x, 0.1, v.z));
  }
};
run(
  (w, h) => {
    let r = 5.8;
    Object.assign(camera, {
      top: r,
      bottom: -r,
      left: (-r * w) / h,
      right: (r * w) / h,
    });
  },
  (t, e) => {
    clock = t;
    const progress = Math.min(
      1,
      Math.max(
        0,
        (-stage.parentElement.getBoundingClientRect().top /
          stage.clientHeight) *
          2,
      ),
    );
    camera.position.set(3 * aim, 6.42 + progress * 1.3, 34);
    camera.lookAt(0, 2.38, 0);
    sun.position.x = Math.min(4, camera.right * 0.53);
    sun.position.y = hour === 2 ? 2.02 : 1.82;
    sun.material.color.setHex(hour === 2 ? 0xd4eaff : 0xffe6af);
    uniforms.darkness.value = hour === 2 ? 1 : 0;
    uniforms.clockTime.value = t;
    uniforms.sunX.value = sun.position.x;
    uniforms.tint.value.lerp(new T.Color(water[hour]), e);
    light.position.set(2, 3, -8);
    light.intensity = [2, 1.4, 0.15][hour];
    rim.intensity = 0.45;
    for (let j = 0; j < attr.count; j++)
      attr.setZ(
        j,
        0.043 *
          Math.sin(attr.getY(j) * 5 + t * 2 + Math.cos(attr.getX(j) * 2)) +
          0.026 * Math.sin(attr.getX(j) * 3 + t),
      );
    attr.needsUpdate = true;
    boat.rotation.set(
      0.07 * Math.sin(t * 2),
      -0.38 + progress * 0.9,
      0.04 * Math.cos(t * 2),
    );
    boat.position.x = Math.sin(t * 0.38) * 0.65;
    bugs.forEach((m, j) => {
      m.position.set(
        6 * Math.sin(j * 35 + t * 0.25),
        1.2 + Math.sin(j + t),
        2 + 5 * Math.sin(j * 3),
      );
      m.scale.setScalar(
        (hour === 2 ? 1.7 : 0.75) * (0.68 + 0.55 * Math.sin(t * 2 + j)),
      );
    });
    ripple.forEach((r, j) => {
      let life = t - click - j * 0.16;
      r.rotation.x = -Math.PI / 2;
      r.visible = life >= 0 && life < 2;
      r.scale.setScalar(life * 1.75);
      r.material.opacity = 0.6 - life * 0.3;
    });
  },
);
