// 把积木盒算出来的形状变成 3D 画面：卡通分层上色、描边、灯光。
import * as THREE from 'three';

const ramp = (() => {
  const data = new Uint8Array([118, 118, 176, 226, 255, 255]);
  const t = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

export const toon = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
const flat = new THREE.MeshBasicMaterial({ vertexColors: true });
const glass = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, transparent: true, opacity: 0.55, depthWrite: false });

function outline(width, tint, mix) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { w: { value: width }, tint: { value: new THREE.Color(tint) }, k: { value: mix }, dim: { value: 1 } },
    vertexShader: 'attribute vec3 line; attribute vec3 color; uniform float w; varying vec3 c; void main(){ c = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position + line * w, 1.); }',
    fragmentShader: 'uniform vec3 tint; uniform float k; uniform float dim; varying vec3 c; void main(){ gl_FragColor = vec4(mix(c * .22, tint, k) * dim, 1.);\n#include <colorspace_fragment>\n}',
  });
}
const ink = outline(0.016, '#3a1f35', 0.55);
const hot = outline(0.045, '#fffdf0', 1);

export const painterlyToon = (map) => new THREE.MeshToonMaterial({ map, gradientMap: ramp });

const geometry = (g) => {
  const b = new THREE.BufferGeometry();
  b.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3));
  b.setAttribute('normal', new THREE.Float32BufferAttribute(g.nor, 3));
  b.setAttribute('color', new THREE.Float32BufferAttribute(g.col, 3));
  b.setAttribute('line', new THREE.Float32BufferAttribute(g.line, 3));
  b.setIndex(g.idx);
  return b;
};

const halo = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,.75)');
  g.addColorStop(0.4, 'rgba(255,255,255,.2)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
})();

const MAX_LAMPS = 5; // 每层楼真正会照亮周围的灯最多几盏，其余只有光晕
let lamps = 0;
export const freshLamps = () => { lamps = 0; };

// shaded: false 时不会被影子盖暗（小人的脸要亮）
// 返回 { object, parts, tick(t, night, real), setNight(on), glow(on) }
export function toObject(kit, { shaded = true } = {}) {
  const object = new THREE.Group();
  const parts = {};
  const lines = [];
  const lampMeshes = [];
  const pictures = [];
  const lights = [];

  (function build(k, into) {
    for (const [kind, g] of Object.entries(k.groups)) {
      const geo = geometry(g);
      const mesh = new THREE.Mesh(geo, kind === 'glow' ? flat : kind === 'glass' ? glass : toon);
      mesh.castShadow = kind === 'solid' || kind === 'lamp';
      mesh.receiveShadow = shaded && kind === 'solid';
      into.add(mesh);
      if (kind === 'lamp') lampMeshes.push(mesh);
      if (kind !== 'glass') {
        const o = new THREE.Mesh(geo, ink);
        o.raycast = () => {};
        into.add(o);
        lines.push(o);
      }
    }
    for (const p of k.pictures) {
      const [w, h] = p.size;
      const px = Math.min(220, 1024 / Math.max(w, h));
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(w * px);
      canvas.height = Math.ceil(h * px);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        p.glow ? new THREE.MeshBasicMaterial({ map: tex, transparent: true }) : Object.assign(painterlyToon(tex), { transparent: true }),
      );
      const holder = new THREE.Group();
      holder.position.set(p.at[0], p.at[1] + h / 2, p.at[2]);
      if (p.tilt) holder.rotation.set(...p.tilt.map((d) => (d * Math.PI) / 180), 'YXZ');
      holder.add(m);
      into.add(holder);
      pictures.push({ ...p, canvas, tex, last: -Infinity, px: px / 100 });
    }
    for (const l of k.lights) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: l.color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
      s.position.set(...l.at);
      s.scale.setScalar(l.reach * 0.8);
      s.raycast = () => {};
      into.add(s);
      let bulb = null;
      if (lamps < MAX_LAMPS) {
        lamps++;
        bulb = new THREE.PointLight(l.color, 0, l.reach * 2, 1.6);
        bulb.position.set(...l.at);
        into.add(bulb);
      }
      lights.push({ s, bulb, reach: l.reach });
    }
    for (const [name, p] of Object.entries(k.parts)) {
      const g = new THREE.Group();
      g.position.set(...p.pivot);
      into.add(g);
      parts[name] = g;
      build(p, g);
    }
  })(kit, object);

  return {
    object,
    parts,
    redraw() { for (const p of pictures) p.last = -Infinity; },
    tick(t, night, real) {
      for (const p of pictures) {
        if (p.last !== -Infinity && !(p.every && t - p.last >= p.every)) continue;
        p.last = t;
        const c = p.canvas.getContext('2d');
        c.save();
        c.scale(p.px, p.px);
        try { p.draw(c, p.size[0] * 100, p.size[1] * 100, t, night, real); } catch (e) { console.warn('图画出错', e); p.every = 0; }
        c.restore();
        p.tex.needsUpdate = true;
      }
    },
    setNight(on, k) {
      for (const m of lampMeshes) m.material = on ? flat : toon;
      for (const l of lights) {
        l.s.material.opacity = 0.42 * k;
        if (l.bulb) l.bulb.intensity = l.reach * 0.95 * k;
      }
    },
    highlight(on) { for (const o of lines) o.material = on ? hot : ink; },
  };
}

export const outlineDim = (k) => { ink.uniforms.dim.value = k; };
