// Biển sơn mài: một mảnh shader vẽ sóng, ánh vàng theo con trỏ và luồng sáng hải đăng.
(() => {
const canvas = document.querySelector('#bien');
const gl = canvas.getContext('webgl', {antialias: false, alpha: false, powerPreference: 'low-power'});
window.Bien = {set still(v) {}, set energy(v) {}};
if (!gl) return;

const VS = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;
varying vec2 v;uniform sampler2D tex;uniform vec2 res,mouse,lamp;uniform float t,ia,reveal,energy,tall;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
// mép phải của gành đá, để sóng không làm đá rung
float rock(float y){
  if(tall>.5)return y<.68?0.:mix(.30,.66,smoothstep(.68,.95,y));
  return y<.7?mix(.24,.39,smoothstep(.57,.7,y)):mix(.39,.15,smoothstep(.76,1.,y));}
void main(){
  float a=res.x/res.y;
  // ảnh vừa bề ngang, neo đáy; phần trời dư được soi gương từ trời trong tranh
  vec2 p=vec2(v.x,(1.-v.y));
  float hgt=a/ia; // chiều cao ảnh so với màn hình
  if(hgt<1.)p.y=1.-(1.-p.y)/hgt; else p.y=.5+(p.y-.5)/hgt+(.5-.5/hgt)*.9;
  float sky=p.y; float m=.11;
  if(p.y<0.){float k=mod(-p.y,2.*m);p.y=k<m?k:2.*m-k;}
  float hz=tall>.5?.515:.572;
  float d=clamp((p.y-hz)/(1.-hz),0.,1.);
  float w=smoothstep(0.,.06,d)*smoothstep(-.01,.05,p.x-rock(p.y));
  float s=1.+energy*.7;
  vec2 q=p;
  q.x+=w*s*(.0012+.0035*d)*sin(p.y*(150.-95.*d)+t*1.5+sin(p.x*9.)*2.);
  q.y+=w*s*(.0008+.0062*d)*sin(p.x*(17.-6.*d)+t*.95+p.y*7.);
  vec3 c=texture2D(tex,q).rgb;
  float lum=dot(c,vec3(.3,.59,.11));
  float gold=smoothstep(.05,.42,c.r-c.b)*smoothstep(.12,.6,lum);
  vec2 asp=vec2(ia,1.);
  // con trỏ là ngọn đèn: vàng quỳ bắt sáng quanh nó
  float dm=length((vec2(p.x,sky)-mouse)*asp);
  float light=exp(-dm*dm*9.);
  c+=c*light*(.35+gold*1.5)*(1.-smoothstep(.35,.8,lum));
  float tw=n(p*asp*95.+vec2(t*.5,-t*.32));
  c+=c*gold*w*smoothstep(.52,.95,tw)*(1.1+energy)*(1.-lum*.7);
  // hải đăng quét chậm, làm lộ bụi vàng trong nền then
  vec2 r=(vec2(p.x,sky)-lamp)*asp;
  float an=3.14159+sin(t*.23)*.62-.12;
  vec2 dir=vec2(cos(an),sin(an));
  float al=dot(r,dir),pe=abs(dot(r,vec2(-dir.y,dir.x)));
  float beam=smoothstep(.0,.05,al)*(1.-smoothstep(.15,1.,pe/(.012+al*.13)))*exp(-al*(tall>.5?1.6:.75));
  beam*=1.-smoothstep(hz-.05,hz,p.y);
  float dust=smoothstep(.72,1.,n(p*asp*230.));
  c+=beam*(vec3(.36,.25,.09)+vec3(1.,.78,.35)*dust*.5+c*1.4*(1.-lum));
  c+=vec3(1.,.72,.3)*exp(-dot(r,r)*2600.)*(.55+.45*sin(t*1.7));
  // mở màn: "mài" lớp then cho tranh hiện ra, vàng hiện trước
  float g=n(p*asp*5.)*.55+n(p*asp*21.)*.3+n(p*asp*70.)*.15;
  float k=smoothstep(g-.12,g+.12,reveal*1.35-.12+gold*.2*reveal);
  vec3 base=vec3(.010,.052,.047);
  c=mix(base,c,k);
  c+=vec3(.9,.6,.2)*(k*(1.-k))*.5*step(reveal,.995);
  gl_FragColor=vec4(c,1.);
}`;
const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
const pr = gl.createProgram();
gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS));
gl.linkProgram(pr); gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a');
gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
const u = {}; for (const k of ['res', 'mouse', 'lamp', 't', 'ia', 'reveal', 'energy', 'tall']) u[k] = gl.getUniformLocation(pr, k);
gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

const LAMP = {'dem': [.938, .263], 'dem-doc': [.872, .347]};
let name = '', ratio = 1, ready = false, still = false, visible = true, energy = 0, wantEnergy = 0;
let clock = 0, last = 0, reveal = .22, raf = 0;
const mouse = [.7, .5], aim = [.7, .5];

// Mở bằng cách nhấp đúp (file://) thì trình duyệt cấm WebGL đọc ảnh, nên dùng bản nhúng base64.
function source(n) {
  if (location.protocol !== 'file:') return Promise.resolve(`anh/${n}.webp`);
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = `anh/${n}.js`;
    s.onload = () => ok(window.ANH[n]); s.onerror = no; document.head.append(s); });
}
async function load() {
  const n = innerWidth / innerHeight <= .65 ? 'dem-doc' : 'dem';
  if (n === name) return; name = n;
  const img = new Image(); img.src = await source(n); await img.decode();
  if (n !== name) return;
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
  ratio = img.width / img.height; ready = true;
  document.documentElement.classList.add('gl');
  kick();
}
function size() {
  const s = Math.min(devicePixelRatio || 1, 1.5, 2200 / innerWidth);
  canvas.width = canvas.clientWidth * s; canvas.height = canvas.clientHeight * s;
  gl.viewport(0, 0, canvas.width, canvas.height);
  load().catch(() => document.documentElement.classList.remove('gl')); kick();
}
function draw(now) {
  raf = 0; if (!ready) return;
  const real = last ? (now - last) / 1000 : 0, dt = Math.min(real, .05); last = now;
  if (still) reveal = 1; else { clock += dt; reveal = Math.min(1, reveal + Math.min(real, .5) / 2.2); }
  energy += (wantEnergy - energy) * .08;
  for (let i = 0; i < 2; i++) mouse[i] += (aim[i] - mouse[i]) * .07;
  gl.uniform2f(u.res, canvas.width, canvas.height); gl.uniform2f(u.mouse, ...mouse);
  gl.uniform2f(u.lamp, ...LAMP[name]); gl.uniform1f(u.t, clock); gl.uniform1f(u.ia, ratio);
  gl.uniform1f(u.reveal, reveal); gl.uniform1f(u.energy, energy); gl.uniform1f(u.tall, name === 'dem-doc' ? 1 : 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (!still && visible) kick();
}
function kick() { if (!raf) raf = requestAnimationFrame(draw); }

document.querySelector('.hero').addEventListener('pointermove', e => {
  const r = canvas.getBoundingClientRect(), hgt = r.width / r.height / ratio;
  aim[0] = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  aim[1] = hgt < 1 ? 1 - (1 - y) / hgt : y;
  if (!still) kick();
});
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }).observe(canvas);
canvas.addEventListener('webglcontextlost', () => document.documentElement.classList.remove('gl'));
addEventListener('resize', size);
window.Bien = {set still(v) { still = v; kick(); }, set energy(v) { wantEnergy = v; }};
size();
})();
