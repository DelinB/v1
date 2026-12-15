// The pigment, as real dust. A few hundred thousand grains simulated on the GPU, in the same air as the smoke:
// they read the fluid sim's velocity, so the wind and the pointer move dust and smoke together.
// Three behaviours behind ?dust=
//   heap     every project has its own pile. It forms from a cloud as it arrives, the pointer ploughs through it,
//            and it blows away grain by grain as it leaves.
//   handful  one handful of pigment travels the whole page. It leaves the hero's ember, lands as each project's pile,
//            changes colour on the way, fills the air in the wind section and burns out in the footer's full stop.
//   pour     pigment pours in from above the screen and builds each pile on a clock.
//
// Rules the dust keeps, whatever the mode:
//   it travels in the rail (columns 1 to 3) and through the empty bands between sections, never across a headline
//   loose grains thin out over body copy, the way the smoke does
//   a pile that is on screen is a finished pile, however fast you got there
(function () {
  'use strict';

  // ---------- the shape of a pile: a slumped cone of powder, one dent, stray grains around its foot ----------
  function vn(x, y) {
    function h(a, b) { var s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }
    var i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j;
    f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
    return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g;
  }
  function pile(seed) {
    var dentA = seed * 2.4 + 0.7, dx = Math.cos(dentA) * 0.34, dy = Math.sin(dentA) * 0.34;
    function rim(a) { return 1 + 0.1 * (vn(Math.cos(a) * 1.4 + seed, Math.sin(a) * 1.4 + seed) - 0.5) * 2 + 0.035 * (vn(Math.cos(a) * 5 + seed, Math.sin(a) * 5) - 0.5) * 2; }
    function height(x, y) {
      var r = Math.sqrt(x * x + y * y), a = Math.atan2(y, x), R = rim(a), t = Math.min(1, r / R);
      var z = 0.7 * Math.pow(1 - Math.pow(t, 1.5), 1.3);
      z += 0.05 * (vn(x * 3.2 + seed * 3, y * 3.2) - 0.5) * (1 - t * 0.5);
      z += 0.018 * (vn(x * 11 + seed, y * 11) - 0.5);
      var ddx = x - dx, ddy = y - dy; z -= 0.09 * Math.exp(-(ddx * ddx + ddy * ddy) / 0.05);
      return Math.max(0, z);
    }
    return { rim: rim, height: height };
  }
  // The height is noise on noise, and every grain asks for it five times (once, plus four for its normal).
  // Asking 260,000 grains blocked the page for 700 ms. So each pile is baked into a small grid once and read from there.
  function field(P) {
    var G = 176, E = 1.3, k = (G - 1) / (2 * E), h = new Float32Array(G * G);
    for (var j = 0; j < G; j++) for (var i = 0; i < G; i++) h[j * G + i] = P.height(i / k - E, j / k - E);
    function at(x, y) {
      var fx = (x + E) * k, fy = (y + E) * k;
      if (fx < 0 || fy < 0 || fx >= G - 1 || fy >= G - 1) return 0;
      var i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, o = j * G + i;
      return (h[o] * (1 - u) + h[o + 1] * u) * (1 - v) + (h[o + G] * (1 - u) + h[o + G + 1] * u) * v;
    }
    return { rim: P.rim, height: at };
  }

  // ---------- the same pile, painted once into a 2D canvas, for reduced motion and for no WebGL ----------
  // One ray per pixel against the same heightfield, the same light and the same grain-to-grain variation as the live dust.
  function paint(el, hexCol, idx) {
    var dpr = 2, r = el.getBoundingClientRect(), KX = 1.9, KY = 1.5;   // always painted at 2x: on a 1x screen the browser scales it down and the grains come out fine instead of blocky
    var bw = Math.max(40, r.width * dpr), bh = Math.max(28, r.height * dpr), W = Math.round(bw * KX), H = Math.round(bh * KY);
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    cv.style.cssText = 'position:absolute;left:' + (-(KX - 1) * 50) + '%;top:' + (-(KY - 1) * 50) + '%;width:' + KX * 100 + '%;height:' + KY * 100 + '%;pointer-events:none';
    el.style.position = 'relative';
    var g = cv.getContext('2d'), n = parseInt(hexCol.replace('#', ''), 16), col = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
    var cx = W * 0.5, cy = (H - bh) / 2 + bh * 0.74, R = bw * 0.47, F0 = field(pile(idx * 1.73 + 0.4)), F = { rim: F0.rim, height: function (x, y) { return F0.height(x, y) - 0.014; } };
    // the contact shadow first, the way the live page lays it
    var sr = Math.round(128 * 0.45 + col[0] * 255 * 0.55 * 0.6), sg = Math.round(117 * 0.45 + col[1] * 255 * 0.55 * 0.6), sb = Math.round(105 * 0.45 + col[2] * 255 * 0.55 * 0.6);
    g.save(); g.translate(cx + R * 0.1, cy + R * 0.06); g.scale(1.12, 0.46);
    var sh = g.createRadialGradient(0, 0, R * 0.55, 0, 0, R * 1.02); sh.addColorStop(0, 'rgba(' + sr + ',' + sg + ',' + sb + ',.3)'); sh.addColorStop(0.7, 'rgba(' + sr + ',' + sg + ',' + sb + ',.2)'); sh.addColorStop(1, 'rgba(' + sr + ',' + sg + ',' + sb + ',0)');
    g.fillStyle = sh; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill(); g.restore();
    var img = g.getImageData(0, 0, W, H), d = img.data;
    var yaw = 0.35 + idx * 0.9, el0 = 0.47, cw = Math.cos(yaw), sw = Math.sin(yaw), ce = Math.cos(el0), se = Math.sin(el0);
    // view axes in the pile's own space: right, up, toward the eye
    var ex = [cw, -sw, 0], ey = [sw * se, cw * se, ce], ez = [-sw * ce, -cw * ce, se];
    var L = [-0.52, 0.62, 0.58], ll = Math.sqrt(L[0] * L[0] + L[1] * L[1] + L[2] * L[2]); L = [L[0] / ll, L[1] / ll, L[2] / ll];
    var lum = col[0] * 0.3 + col[1] * 0.59 + col[2] * 0.11, vk = 0.45 + 0.55 * Math.min(1, Math.max(0, (lum - 0.05) / 0.25));
    function hash(a, b) { var s = Math.sin(a * 127.1 + b * 311.7 + idx * 17.3) * 43758.5453; return s - Math.floor(s); }
    function put(o, sv, a) {
      var ia = 1 - a;
      d[o] = d[o] * ia + Math.min(255, col[0] * sv * 255) * a; d[o + 1] = d[o + 1] * ia + Math.min(255, col[1] * sv * 255) * a; d[o + 2] = d[o + 2] * ia + Math.min(255, col[2] * sv * 255) * a;
      d[o + 3] = Math.min(255, d[o + 3] * ia + 255 * a);
    }
    var STEPS = 30, ZT = 0.78;
    for (var py = 0; py < H; py++) for (var px = 0; px < W; px++) {
      var sx = (px + 0.5 - cx) / R, sy = (cy - (py + 0.5)) / R;
      if (sx < -1.25 || sx > 1.25 || sy < -0.7 || sy > 1.0) continue;
      // along the ray, z = sy * ce + t * se. Walk from the top of the pile's box down to the table.
      var t1 = (ZT - sy * ce) / se, t0 = (0 - sy * ce) / se, hit = -1, tp = t1;
      for (var k = 1; k <= STEPS; k++) {
        var t = t1 + (t0 - t1) * k / STEPS, X = sx * ex[0] + sy * ey[0] + t * ez[0], Y = sx * ex[1] + sy * ey[1] + t * ez[1], Z = sy * ce + t * se;
        if (Z <= F.height(X, Y)) { var lo = tp, hi = t; for (var b = 0; b < 5; b++) { var m = (lo + hi) / 2; if (sy * ce + m * se <= F.height(sx * ex[0] + sy * ey[0] + m * ez[0], sx * ex[1] + sy * ey[1] + m * ez[1])) hi = m; else lo = m; } hit = hi; break; }
        tp = t;
      }
      if (hit < 0) continue;
      var hx = sx * ex[0] + sy * ey[0] + hit * ez[0], hy = sx * ex[1] + sy * ey[1] + hit * ez[1], hz = F.height(hx, hy);
      var gc = hash(Math.floor(px / (1.5 * dpr)), Math.floor(py / (1.5 * dpr)));
      var al = hz < 0.07 ? hz / 0.07 : 1; al = al * al * (3 - 2 * al) * (hz < 0.07 ? 0.7 + 0.3 * gc : 1);   // the foot thins out softly instead of ending on a line
      var e = 0.02, nx = -(F.height(hx + e, hy) - F.height(hx - e, hy)) / (2 * e), ny = -(F.height(hx, hy + e) - F.height(hx, hy - e)) / (2 * e), nl = Math.sqrt(nx * nx + ny * ny + 1);
      nx /= nl; ny /= nl; var nz = 1 / nl;
      var dl = Math.max(0, (ex[0] * nx + ex[1] * ny) * L[0] + (ey[0] * nx + ey[1] * ny + ey[2] * nz) * L[1] + (ez[0] * nx + ez[1] * ny + ez[2] * nz) * L[2]);
      var tt = Math.min(1, hz / 0.22), ao = 0.8 + 0.2 * tt * tt * (3 - 2 * tt);
      var g2 = hash(px + 31.7, py + 11.3), sv = (0.46 + 0.82 * dl) * ao * (1 + (gc - 0.5) * 0.26 * vk + (g2 - 0.5) * 0.08 * vk);
      put((py * W + px) * 4, sv, al);
    }
    // stray grains around the foot
    var seedR = 1 + idx * 7919; function rnd() { seedR = (seedR * 16807) % 2147483647; return seedR / 2147483647; }
    for (var s = 0; s < 2600; s++) {
      var a = rnd() * Math.PI * 2, far = rnd(), rr = F.rim(a) * (0.9 + far * far * 0.85), x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      var qx = Math.round(cx + (ex[0] * x + ex[1] * y) * R), qy = Math.round(cy - (ey[0] * x + ey[1] * y) * R), sz = rnd() < 0.3 ? 2 : 1, sv2 = 0.86 + rnd() * 0.28;
      for (var oy = 0; oy < sz; oy++) for (var ox = 0; ox < sz; ox++) { var X2 = qx + ox, Y2 = qy + oy; if (X2 >= 0 && Y2 >= 0 && X2 < W && Y2 < H) put((Y2 * W + X2) * 4, sv2, 0.8); }
    }
    g.putImageData(img, 0, 0);
    el.appendChild(cv);
    return cv;
  }

  function SfumoDust(env) {
    var THREE = env.THREE, renderer = env.renderer, touch = env.touch, mode = env.mode;
    var MODE = mode === 'handful' ? 1 : mode === 'pour' ? 2 : 0;
    var heapsDef = env.heaps;                 // [{ el, color:[r,g,b] }] in page order
    var NH = heapsDef.length;
    var count = MODE === 1 ? (touch ? 56000 : 150000) : (touch ? 110000 : 260000);
    var S = Math.ceil(Math.sqrt(count)); count = S * S;
    // The first 22% of the grains are a larger under-layer that closes the pile's surface. With fewer grains per pile
    // (a phone, or five piles sharing one budget) they have to be bigger, or paper shows through the face as pale flecks.
    var PER = count / (MODE === 1 ? 1 : NH), BODY = Math.max(0.22, Math.min(0.4, 9000 / PER));   // share of grains in the under-layer
    var BODY_K = Math.max(1.15, Math.min(3.2, Math.sqrt(33000 / (PER * BODY)) * 1.12)).toFixed(2);

    var home = new Float32Array(count * 4), norm = new Float32Array(count * 4), meta = new Float32Array(count * 4), init = new Float32Array(count * 4);
    var piles = []; for (var hi = 0; hi < (MODE === 1 ? 1 : 5); hi++) piles.push(field(pile(hi * 1.73 + 0.4)));
    function rnd() { return Math.random(); }
    for (var i = 0; i < count; i++) {
      var idx = MODE === 1 ? 0 : i % NH, P = piles[idx];
      var a = rnd() * Math.PI * 2, R = P.rim(a), scat = i > count * BODY && rnd() < 0.05, x, y, z, nx = 0, ny = 0, nz = 1;
      if (scat) {
        var far = rnd(); var rr = R * (0.96 + far * far * far * far * 0.8);
        x = Math.cos(a) * rr; y = Math.sin(a) * rr; z = 0;
      } else {
        var r = Math.sqrt(rnd()) * R;
        x = Math.cos(a) * r; y = Math.sin(a) * r; z = P.height(x, y);
        var e = 0.02, hx = P.height(x + e, y) - P.height(x - e, y), hy = P.height(x, y + e) - P.height(x, y - e);
        nx = -hx / (2 * e); ny = -hy / (2 * e); var nl = Math.sqrt(nx * nx + ny * ny + 1); nx /= nl; ny /= nl; nz = 1 / nl;
      }
      var s = rnd(), s2 = rnd();
      home[i * 4] = x; home[i * 4 + 1] = y; home[i * 4 + 2] = z; home[i * 4 + 3] = s;
      norm[i * 4] = nx; norm[i * 4 + 1] = ny; norm[i * 4 + 2] = nz; norm[i * 4 + 3] = scat ? 1 : 0;
      meta[i * 4] = s2; meta[i * 4 + 1] = rnd(); meta[i * 4 + 2] = i < count * BODY ? -1 : rnd(); meta[i * 4 + 3] = idx;
      init[i * 4] = -9999; init[i * 4 + 1] = -9999; init[i * 4 + 2] = 0; init[i * 4 + 3] = 0;
    }
    function dataTex(d) { var t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; }
    var tHome = dataTex(home), tNorm = dataTex(norm), tMeta = dataTex(meta), tInit = dataTex(init);

    var canFloat = !!renderer.extensions.has('EXT_color_buffer_float');
    function srt() { return new THREE.WebGLRenderTarget(S, S, { type: canFloat ? THREE.FloatType : THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false }); }
    var pos = [srt(), srt()], vel = [srt(), srt()], pi0 = 0, vi0 = 0;

    var uHeap = []; for (var u = 0; u < 5; u++) uHeap.push(new THREE.Vector4(-9999, -9999, 100, 1));
    var uCols = []; for (var c = 0; c < 5; c++) { var col = (heapsDef[c % NH] || { color: [0.8, 0.4, 0.1] }).color; uCols.push(new THREE.Vector3(col[0], col[1], col[2])); }
    var uRot = new THREE.Matrix3();
    var uDent = []; for (var di = 0; di < 5; di++) { var dsd = (MODE === 1 ? 0 : di) * 1.73 + 0.4, da = dsd * 2.4 + 0.7; uDent.push(new THREE.Vector2(Math.cos(da) * 0.34, Math.sin(da) * 0.34)); }   // where each pile's dent is, as pile() places it
    function rectArr(n) { var a = []; for (var q = 0; q < n; q++) a.push(new THREE.Vector4()); return a; }
    var uCopy = env.copy || rectArr(10), uSoft = env.soft || rectArr(6);

    var COMMON = [
      'precision highp float;varying vec2 vUv;',
      'uniform sampler2D tPos,tVel,tHome,tMeta,tAir;uniform vec4 uHeap[5];uniform mat3 uRot;uniform vec2 uRes,uWind,uPtrA,uPtrB,uPtrV,uDrift,uCarrier,uPullAt,uAirOff,uBand,uSpread,uPullBias;',
      'uniform float uDt,uTime,uAirK,uPtrR,uShift,uAllAir,uPull,uCarrierOn,uAirSpeed,uSnap,uHk,uJit;',
      '#define MODE ' + MODE,
      'float vh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
      'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(vh(i),vh(i+vec2(1,0)),f.x),mix(vh(i+vec2(0,1)),vh(i+vec2(1,1)),f.x),f.y);}',
      'vec2 flut(vec2 p){float e=.1;return vec2(vn(p+vec2(0.,e))-vn(p-vec2(0.,e)),-(vn(p+vec2(e,0.))-vn(p-vec2(e,0.))))/(2.*e);}',
      'float segd(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-6),0.,1.);return length(pa-ba*h);}',
      'vec2 homeOf(vec4 H,vec4 h){vec3 q=uRot*vec3(H.xy,H.z*uHk);return h.xy+vec2(q.x,-q.y)*h.z;}',
      'float relOf(float seed,float hw){float a=seed*.6;return smoothstep(a,a+.15,hw);}',
      // the air over the wind section: a box as wide as the screen and as tall as the gap between the copy and the ruler
      'vec2 airBox(){return vec2(uRes.x+80.,max(uBand.y-uBand.x,60.));}'
    ].join('\n');

    var velMat = new THREE.ShaderMaterial({
      vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.);}',
      fragmentShader: COMMON + [
        '',
        'void main(){',
        ' vec4 P=texture2D(tPos,vUv),V=texture2D(tVel,vUv),H=texture2D(tHome,vUv),M=texture2D(tMeta,vUv);',
        ' int ix=int(M.w+.5);vec4 h=uHeap[ix];float seed=H.w,s2=M.x;',
        ' vec2 home=homeOf(H,h);',
        ' vec2 air=texture2D(tAir,clamp(vec2(P.x/uRes.x,1.-P.y/uRes.y),0.,1.)).xy+uWind;air*=uAirK;air.y=-air.y;',
        ' vec2 fl=flut(P.xy*.007+vec2(uTime*.05,-uTime*.08)+seed*3.)*26.;',
        ' float dist=P.w;',
        '#if MODE==2',
        // pour: a grain waits above the screen until the pile needs it, falls, lands and stays
        ' if(s2>h.w){gl_FragColor=vec4(0.,0.,0.,0.);return;}',
        ' if(V.w<.5){',
        '  float tx=mix(h.x+(M.y-.5)*7.+sin(uTime*1.3+P.y*.006)*2.+(abs(M.z)-.5)*7.,home.x,smoothstep(-(30.+h.z*.5),0.,P.y-home.y));',
        '  vec2 nv=vec2((tx-P.x)*18.+air.x*.35,max(V.y,300.+M.y*760.)+uDt*(1100.+M.z*700.));nv.y=min(nv.y,1700.);',
        '  float landed=P.y>=home.y-1.?1.:0.;gl_FragColor=vec4(nv*(1.-landed*.9),0.,landed);return;',
        ' }',
        ' float rel=0.;',
        '#else',
        ' float rel=relOf(seed,h.w);',
        '#endif',
        ' float free=clamp(max(rel,dist*1.2),0.,1.);',
        // each loose grain also wanders on its own, so a cloud stays a cloud of powder and never closes into a sheet
        ' vec2 jit=flut(vec2(seed*91.+s2*13.,uTime*.9+seed*7.))*uJit*(.4+s2);',
        ' vec2 fv=V.xy+(air*(.8+.7*s2)+fl+jit+uDrift*(.5+s2)*rel-V.xy)*(1.-exp(-uDt*(2.+3.*s2)));',
        ' fv.y-=uDt*(rel*(18.+40.*s2));',
        ' fv+=(home-P.xy)*uDt*1.6*(1.-rel)*dist;',
        '#if MODE==1',
        ' if(uCarrierOn>0.&&rel>.01){',
        '  vec2 off=(vec2(cos(seed*40.),sin(seed*40.)*1.5)*(42.+pow(s2,1.6)*235.)+flut(vec2(seed*9.,uTime*.22))*70.)*uSpread;',
        '  float kk=.9+pow(seed,2.)*3.4;',
        '  fv+=((uCarrier+off-P.xy)*kk-fv*(1.1+kk*.5))*uDt*rel*uCarrierOn;',
        ' }',
        // airborne: every grain has a place in the box that moves with the wind, and wraps round
        ' if(uAllAir>0.){vec2 box=airBox();vec2 sf=vec2(fract(M.y*7.31+seed),fract(abs(M.z)*5.17+s2));',
        '  vec2 spot=vec2(sf.x*box.x-40.,uBand.x+sf.y*box.y)+uAirOff*(.55+s2*.9);vec2 dd=spot-P.xy;dd-=floor(dd/box+.5)*box;',
        '  vec2 w=uDrift*(.55+s2*.9)*uAirSpeed+fl*(1.+uAirSpeed*.4)+air*.4+dd*2.;fv=mix(fv,w,uAllAir*(1.-exp(-uDt*4.)));}',
        // the end: everything loose is drawn into the footer ember, turning as it goes
        ' if(uPull>0.){vec2 q0=uPullAt-P.xy;float l0=length(q0);vec2 q=q0+uPullBias*smoothstep(50.,380.,l0);float l=max(length(q),1.);',
        '  fv=mix(fv,q/l*(90.+l*(1.4+2.2*seed))+vec2(-q.y,q.x)/l*(70.*(1.-uPull)+18.),uPull*(1.-exp(-uDt*5.)));}',
        '#endif',
        ' float k=70.;vec2 bv=V.xy+((home-P.xy)*k-V.xy*2.*sqrt(k))*uDt;',
        ' vec2 v=mix(bv,fv,free);',
        // the pointer ploughs through the grains
        ' float d=segd(P.xy,uPtrA,uPtrB);float g=exp(-d*d/(uPtrR*uPtrR));float sp=length(uPtrV);',
        ' if(sp>20.){vec2 rad=P.xy-uPtrB;rad/=max(length(rad),1.);v+=(uPtrV*.1+rad*sp*.11+vec2(0.,-sp*.06))*g*(.3+s2)*min(uDt*60.,2.);}',
        ' v=clamp(v,vec2(-1800.),vec2(1800.));',
        ' gl_FragColor=vec4(v,0.,V.w);',
        '}'].join('\n'),
      uniforms: {}, depthTest: false, depthWrite: false
    });
    var posMat = new THREE.ShaderMaterial({
      vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.);}',
      fragmentShader: COMMON + [
        '',
        'void main(){',
        ' vec4 P=texture2D(tPos,vUv),V=texture2D(tVel,vUv),H=texture2D(tHome,vUv),M=texture2D(tMeta,vUv);',
        ' int ix=int(M.w+.5);vec4 h=uHeap[ix];float seed=H.w,s2=M.x;',
        ' vec2 home=homeOf(H,h);',
        ' vec2 off=vec2(cos(seed*61.),sin(seed*61.))*(50.+M.y*M.y*h.z*2.6);',
        '#if MODE==2',
        ' if(s2>h.w){gl_FragColor=vec4(h.x+(M.y-.5)*7.,-30.-abs(M.z)*520.,0.,0.);return;}',
        ' if(uSnap>.5){gl_FragColor=vec4(home,0.,0.);return;}',
        '#elif MODE==0',
        ' if(h.w>=.999){gl_FragColor=vec4(home+off,0.,0.);return;}',
        '#endif',
        ' vec2 p=P.xy+V.xy*uDt;p.y-=uShift;',
        '#if MODE!=2',
        // scrolled past in a hurry: a grain that belongs to the pile is simply on the pile
        ' if(uSnap>.5&&relOf(seed,h.w)<.5)p=mix(p,home,1.-exp(-uDt*70.));',
        '#endif',
        '#if MODE==1',
        ' if(uAllAir>.97){vec2 box=airBox();p.x=mod(p.x+40.,box.x)-40.;p.y=uBand.x+mod(p.y-uBand.x,box.y);}',
        ' else if(p.x<-uRes.x*.5||p.x>uRes.x*1.5||p.y<-uRes.y||p.y>uRes.y*2.)p=uCarrier+off*.4*uSpread;',
        '#endif',
        ' float d=segd(p,uPtrA,uPtrB);float g=exp(-d*d/(uPtrR*uPtrR));float sp=length(uPtrV);',
        ' float hit=g*smoothstep(30.,420.,sp)*(.5+s2*.9);',
        ' float w=max(P.w*exp(-uDt*(.26+abs(M.z)*.34)),hit);if(w<.02)w=0.;',
        ' gl_FragColor=vec4(p,0.,w);',
        '}'].join('\n'),
      uniforms: {}, depthTest: false, depthWrite: false
    });
    var shared = {
      tPos: { value: null }, tVel: { value: null }, tHome: { value: tHome }, tMeta: { value: tMeta }, tAir: { value: null },
      uHeap: { value: uHeap }, uRot: { value: uRot }, uRes: { value: new THREE.Vector2(1, 1) }, uWind: { value: new THREE.Vector2() },
      uPtrA: { value: new THREE.Vector2(-9999, -9999) }, uPtrB: { value: new THREE.Vector2(-9999, -9999) }, uPtrV: { value: new THREE.Vector2() }, uDrift: { value: new THREE.Vector2(30, 0) },
      uCarrier: { value: new THREE.Vector2() }, uPullAt: { value: new THREE.Vector2() }, uAirOff: { value: new THREE.Vector2() }, uBand: { value: new THREE.Vector2(0, 300) },
      uDt: { value: 0.016 }, uTime: { value: 0 }, uAirK: { value: 1 }, uPtrR: { value: touch ? 60 : 52 }, uShift: { value: 0 }, uAllAir: { value: 0 }, uPull: { value: 0 }, uCarrierOn: { value: 0 }, uAirSpeed: { value: 1 },
      uSpread: { value: new THREE.Vector2(1, 1) }, uSnap: { value: 0 }, uHk: { value: 1 }, uJit: { value: 60 }, uPullBias: { value: new THREE.Vector2() }
    };
    velMat.uniforms = shared; posMat.uniforms = shared;

    // ---------- drawing the grains ----------
    var refs = new Float32Array(count * 3);
    for (var ri = 0; ri < count; ri++) { refs[ri * 3] = ((ri % S) + 0.5) / S; refs[ri * 3 + 1] = (Math.floor(ri / S) + 0.5) / S; }
    var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(refs, 3));
    var drawMat = new THREE.ShaderMaterial({
      transparent: true, depthTest: false, depthWrite: false,
      vertexShader: [
        'precision highp float;uniform sampler2D tPos,tVelP,tHome,tNorm,tMeta;uniform vec4 uHeap[5];uniform vec3 uCols[5];uniform mat3 uRot;uniform vec2 uRes;',
        'uniform float uDpr,uPig,uAirMix,uColT,uGlobal,uAllAir,uFreeA,uAirFrac,uPull,uHot,uHk,uGustLo,uGustF,uSP;uniform vec2 uDent[5];uniform vec3 uColA,uColB;uniform vec2 uAirOff,uBand,uWd,uPullAt;uniform vec4 uCopy[10];uniform vec4 uSoft[6];',
        'varying vec4 vC;varying vec3 vD;',
        '#define MODE ' + MODE,
        'float relOf(float seed,float hw){float a=seed*.6;return smoothstep(a,a+.15,hw);}',
        'float vh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
        'float vnz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(vh(i),vh(i+vec2(1,0)),f.x),mix(vh(i+vec2(0,1)),vh(i+vec2(1,1)),f.x),f.y);}',
        'float prof(float r){float t=min(r,1.);return .7*pow(max(1.-pow(t,1.5),0.),1.3);}',
        'float inRect(vec4 r,vec2 p,float f){if(r.z<=r.x)return 0.;vec2 d=max(max(r.xy-p,p-r.zw),0.);return 1.-smoothstep(0.,f,length(d));}',
        'void main(){',
        ' vec2 ref=position.xy;vec4 P=texture2D(tPos,ref),H=texture2D(tHome,ref),N=texture2D(tNorm,ref),M=texture2D(tMeta,ref);',
        ' int ix=int(M.w+.5);vec4 h=uHeap[ix];float seed=H.w,s2=M.x;',
        ' vec3 n=uRot*normalize(vec3(N.xy*uHk,N.z));vD=vec3(1.,0.,1.);',
        '#if MODE==2',
        ' float rel=0.;float hidden=s2>h.w?1.:0.;',
        '#else',
        ' float rel=relOf(seed,h.w);float hidden=0.;',
        '#endif',
        ' float free=clamp(max(rel,P.w*1.2),0.,1.);',
        // Grains the pile itself hides are not drawn. Facing away is not enough of a test: the foot of the far side lies
        // nearly flat, faces the eye, and used to show through the near face as a pale band with a dark seam under the apex.
        // So each sitting grain looks toward the eye along the pile's own profile and is dropped if the pile is in the way.
        ' float occ=0.;if(free<.5){vec3 ez=vec3(uRot[0][2],uRot[1][2],uRot[2][2]);vec3 Pl=vec3(H.xy,H.z*uHk);',
        // the profile has to carry the pile's spoon dent too, or the dent's far wall counts as hidden and leaves a sliver of paper
        '  vec2 dn=uDent[ix];for(int k=1;k<=10;k++){vec3 Q=Pl+ez*(float(k)*.22);vec2 dq=Q.xy-dn;if(Q.z<(prof(length(Q.xy))-.09*exp(-dot(dq,dq)/.05))*uHk-.045){occ=1.;break;}}}',
        ' float back=(1.-free)*max((1.-N.w)*step(n.z,.03),occ);',
        ' if(back>.5||hidden>.5){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;vC=vec4(0.);return;}',
        ' float body=M.z<0.?1.:0.;',
        '#if MODE==1',
        ' vec3 base=mix(uColA,uColB,smoothstep(seed*.55,seed*.55+.45,uColT));',
        // in the wind the handful comes apart into the five pigments again, one ribbon each, in page order
        ' float rb=fract(abs(M.z)*5.17+s2)*5.+(seed-.5)*.28;',
        ' base=mix(base,uCols[int(mod(floor(rb+5.),5.))],uAirMix);',
        '#else',
        ' vec3 base=uCols[ix];',
        '#endif',
        // a dark pigment shows every bright grain, so its grain-to-grain variation is turned down. The under-layer gets none.
        ' float vk=mix(.45,1.,smoothstep(.05,.3,dot(base,vec3(.3,.59,.11))))*(1.-body);',
        ' vec3 L=normalize(vec3(-.52,.62,.58));float dl=max(dot(n,L),0.);',
        ' float ao=mix(.8,1.,smoothstep(0.,.22,H.z+N.w));',
        ' float shade=(.46+.82*dl)*ao*(1.+(s2-.5)*.26*vk);',
        ' if(M.y>.965)shade*=1.+.2*vk;if(M.y<.03)shade*=1.-.28*vk;',
        ' vec3 col=mix(base*shade,base*(.86+s2*.28),free);',
        ' float a=1.;',
        ' float vis=step(s2,.36)*.76;a*=mix(1.,vis,free);',
        '#if MODE==0',
        ' float s0=seed*.6+.15;a*=1.-clamp((h.w-s0)/.25,0.,1.);',
        '#endif',
        ' float size=(1.25+1.1*pow(seed,3.))*(1.+step(.91,fract(seed*37.))*.85*free);float R=h.z/150.;',
        '#if MODE==1',
        ' float airA=1.;',
        ' if(uAllAir>.001){vec2 bx=vec2(uRes.x+80.,max(uBand.y-uBand.x,60.));float bv=(P.y-uBand.x)/bx.y;',
        '  vec2 gp=P.xy-uAirOff*.8;vec2 gq=vec2(dot(gp,uWd)*.0015,dot(gp,vec2(-uWd.y,uWd.x))*.0046);float gf=1.+uGustF;float gust=vnz(gq*gf)*.55+vnz(gq*gf*2.7+3.1)*.45;',
        '  float bw=bv+(vnz(vec2(gp.x*.004,2.7))-.5)*.22;float edge=smoothstep(.0,.3,bw)*smoothstep(1.,.72,bw);',
        '  float mote=step(.965,M.y);',
        '  airA=step(s2,uAirFrac)*smoothstep(uGustLo,uGustLo+.26,gust)*edge*mix(1.,.5,mote);size*=mix(1.,mix(.8,1.9,mote),uAllAir);}',
        ' a*=uGlobal*mix(mix(uFreeA,1.,1.-free),airA,uAllAir);',
        // the last of it: grains glow as they near the ember and are gone when they reach it
        ' if(uPull>0.){float pd=length(P.xy-uPullAt);a*=mix(1.,smoothstep(5.,54.,pd),uPull);col=mix(col,vec3(.96,.42,.12),uPull*(1.-smoothstep(20.,150.,pd))*.85*uHot);}',
        '#endif',
        ' if(body>.5&&free>.5)a=0.;',
        ' if(body>.5)col=mix(col,col*.94,.5);',
        // loose grains and the stray ones round a pile keep off the copy
        ' float lo=max(free,N.w);if(lo>.01&&a>0.){float mk=0.,ms=0.;for(int i=0;i<10;i++)mk=max(mk,inRect(uCopy[i],P.xy,86.));for(int j=0;j<6;j++)ms=max(ms,inRect(uSoft[j],P.xy,92.));float keep=1.-max(mk,ms*.93)*lo;a*=keep*keep;}',
        ' float px=max(1.,mix(size*mix(R,1.1,free),(4.6+2.6*s2)*max(R,.78)*' + BODY_K + '*mix(.5,1.,smoothstep(0.,.16,H.z)),body));',
        // a grain that is moving draws as a short streak along its path, so speed is something you can see
        ' vec2 vv=texture2D(tVelP,ref).xy;float spd=length(vv);float st=1.+clamp(spd*mix(.006,.011,uAllAir)/px,0.,mix(1.5,5.,uAllAir))*free*(1.-body);st=max(st,1.+.7*uAllAir*free);',
        ' if(spd>1.)vD.xy=vv/spd;vD.z=st;a/=mix(1.,sqrt(st),.65);',
        // in the shadow pass a grain is smaller than one texel of the target, where it would be drawn a whole texel big:
        // it gets the share of the texel it really covers, or every stray grain would cast the shadow of a pebble
        ' float ps=uDpr*px*st;if(uSP>.5)a*=min(1.,ps*ps)*mix(1.,.5,free)*(1.-.8*uAllAir*free);',   // lighter in flight, almost none from the wind band
        ' gl_PointSize=ps;',
        ' gl_Position=vec4(P.x/uRes.x*2.-1.,1.-P.y/uRes.y*2.,0.,1.);',
        ' vC=vec4(col,a*mix(1.,.6,uPig));',
        '}'].join('\n'),
      fragmentShader: 'precision highp float;varying vec4 vC;varying vec3 vD;void main(){if(vC.a<=.001)discard;vec2 q=gl_PointCoord-.5;float d=length(vec2(dot(q,vD.xy),dot(q,vec2(-vD.y,vD.x))*vD.z));float m=smoothstep(.5,.28,d);gl_FragColor=vec4(vC.rgb,vC.a*m);}',
      uniforms: { tPos: { value: null }, tVelP: { value: null }, tHome: { value: tHome }, tNorm: { value: tNorm }, tMeta: { value: tMeta }, uHeap: { value: uHeap }, uCols: { value: uCols }, uRot: { value: uRot }, uRes: shared.uRes, uDpr: { value: env.dpr }, uPig: env.pig,
        uColA: { value: new THREE.Vector3() }, uColB: { value: new THREE.Vector3() }, uColT: { value: 0 }, uAirMix: { value: 0 }, uGlobal: { value: MODE === 1 ? 0 : 1 }, uAllAir: shared.uAllAir, uAirOff: shared.uAirOff, uBand: shared.uBand,
        uFreeA: { value: 1 }, uAirFrac: { value: 0.3 }, uWd: { value: new THREE.Vector2(1, 0) }, uPull: shared.uPull, uPullAt: shared.uPullAt, uHot: { value: 1 }, uHk: shared.uHk, uGustLo: { value: 0.3 }, uGustF: { value: 0 }, uSP: { value: 0 }, uDent: { value: uDent }, uCopy: { value: uCopy }, uSoft: { value: uSoft } }
    });
    var points = new THREE.Points(geo, drawMat); points.frustumCulled = false; points.renderOrder = 1.5; env.scene.add(points);
    var shadowScene = new THREE.Scene(), shadowPoints = new THREE.Points(geo, drawMat); shadowPoints.frustumCulled = false; shadowScene.add(shadowPoints);

    // a soft contact shadow under each pile
    var shadowMat = function () {
      return new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false,
        vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'precision highp float;varying vec2 vUv;uniform float uA,uPig;void main(){vec2 p=(vUv-.5)*2.;p.x+=.04;float g=exp(-dot(p,p)*3.4);gl_FragColor=vec4(vec3(.2,.16,.12),uA*g*(1.-uPig));}',
        uniforms: { uA: { value: 0 }, uPig: env.pig } });
    };
    var shadows = []; for (var si = 0; si < (MODE === 1 ? 1 : NH); si++) { var sm = new THREE.Mesh(env.unit, shadowMat()); sm.renderOrder = 0.5; env.scene.add(sm); shadows.push(sm); }

    // ---------- first fill ----------
    var fill = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.);}', fragmentShader: 'varying vec2 vUv;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,vUv);}', uniforms: { t: { value: tInit } }, depthTest: false, depthWrite: false });
    [pos[0], pos[1], vel[0], vel[1]].forEach(function (r) { env.run(fill, r); });
    renderer.setRenderTarget(null);

    // ---------- where the piles are ----------
    var rects = [], lastW = 0, lastH = 0;
    function measure(W, H) {
      lastW = W; lastH = H;
      rects = heapsDef.map(function (d, i) {
        var r = d.el.getBoundingClientRect();
        return { kind: 'pile', x: r.left + r.width * 0.5, y: r.top + r.height * 0.74, R: r.width * (touch ? 0.46 : 0.47), rel: 1, p: 0, col: d.color, i: i };
      });
      shared.uRes.value.set(W, H);
    }

    function ease(t) { return t * t * (3 - 2 * t); }
    function clamp01(x) { return Math.max(0, Math.min(1, x)); }
    function ramp(a, b, x) { return ease(clamp01((x - a) / (b - a))); }
    // x as a function of page y, through a list of [y, x] points, eased between neighbours
    function route(pts, y) {
      if (y <= pts[0][0]) return pts[0][1];
      for (var q = 1; q < pts.length; q++) if (y <= pts[q][0]) { var a = pts[q - 1], b = pts[q]; return a[1] + (b[1] - a[1]) * ease((y - a[0]) / Math.max(1, b[0] - a[0])); }
      return pts[pts.length - 1][1];
    }

    var windK = 1, spSm = 0, fast = 0, yawOff = 0;
    // s: { dt, time, cur, dScroll, W, H, mouse, mdx, mdy, velTex, windSm, simH, emberPage:[x,y], footerPage:[x,y], windRect, kmh, windDir:[x,y],
    //      maxCur, marks: { band:[y0,y1], apprTop, footTop, pinTop, pinLen } }  (marks are page y)
    var out = { heat: 0, puff: null };
    function step(s) {
      var dt = s.dt;
      shared.uDt.value = dt; shared.uTime.value = s.time; shared.uShift.value = s.dScroll;
      shared.tAir.value = s.velTex; shared.uAirK.value = s.H / s.simH; shared.uWind.value.copy(s.windSm);
      var kmh = Math.min(s.kmh, 120);
      windK = 8 + kmh * 5.4;
      shared.uDrift.value.set(s.windDir[0] * windK, -s.windDir[1] * windK);
      shared.uAirSpeed.value = 1 + kmh / 48;
      shared.uAirOff.value.x += shared.uDrift.value.x * shared.uAirSpeed.value * dt; shared.uAirOff.value.y += shared.uDrift.value.y * shared.uAirSpeed.value * dt;
      var dl = Math.hypot(shared.uDrift.value.x, shared.uDrift.value.y) || 1;
      drawMat.uniforms.uWd.value.set(shared.uDrift.value.x / dl, shared.uDrift.value.y / dl);
      drawMat.uniforms.uAirFrac.value = 0.36 + 0.1 * Math.min(1, kmh / 70);
      drawMat.uniforms.uGustLo.value = 0.27 - 0.17 * Math.min(1, kmh / 60); drawMat.uniforms.uGustF.value = 0.9 * Math.min(1, kmh / 60);   // a breeze comes in long wisps, a gale in short ones, never one big hole
      if (s.mouse.has) { shared.uPtrA.value.set(s.mouse.px0, s.mouse.py0); shared.uPtrB.value.set(s.mouse.x, s.mouse.y); shared.uPtrV.value.set(s.mdx / Math.max(dt, 0.001), s.mdy / Math.max(dt, 0.001)); }
      else { shared.uPtrA.value.set(-9999, -9999); shared.uPtrB.value.set(-9999, -9999); shared.uPtrV.value.set(0, 0); }
      // how hard the page is being thrown, in px per second. Quick to notice, slower to forget.
      var sp = Math.abs(s.dScroll) / Math.max(dt, 0.001);
      spSm += (sp - spSm) * (1 - Math.exp(-dt * (sp > spSm ? 40 : 5)));
      fast = ramp(2200, 4200, spSm);

      out.puff = null; out.haze = null; out.heat = 0;
      shared.uSnap.value = 0; shared.uPull.value = 0;
      if (MODE === 1) stepHandful(s); else stepPiles(s);

      // the piles turn slowly and lean with the pointer, which is what gives them away as 3D
      var yaw = yawOff + s.time * 0.05 + (s.mouse.has ? (s.mouse.x / s.W - 0.5) * 0.5 : 0), el = 0.47 + (s.mouse.has ? (s.mouse.y / s.H - 0.5) * 0.12 : 0);
      var cy = Math.cos(yaw), sy = Math.sin(yaw), ce = Math.cos(el), se = Math.sin(el);
      // local x,y on the table and z up, to view x right, y up, z toward the camera
      uRot.set(cy, -sy, 0, sy * se, cy * se, ce, -sy * ce, -cy * ce, se);

      // grains
      velMat.uniforms.tPos.value = pos[pi0].texture; velMat.uniforms.tVel.value = vel[vi0].texture;
      env.run(velMat, vel[1 - vi0]); vi0 = 1 - vi0;
      posMat.uniforms.tVel.value = vel[vi0].texture;
      env.run(posMat, pos[1 - pi0]); pi0 = 1 - pi0;
      drawMat.uniforms.tPos.value = pos[pi0].texture; drawMat.uniforms.tVelP.value = vel[vi0].texture;
      return out;
    }

    function setShadow(sm, x, y, R, a, W, H) {
      sm.visible = a > 0.003 && y > -R * 2 && y < H + R * 2;
      sm.scale.set(R * 3.0, R * 1.2, 1);
      sm.position.set(x - W / 2, H / 2 - (y + R * 0.03), 0);
      sm.material.uniforms.uA.value = a;
    }

    function stepPiles(s) {
      var W = s.W, H = s.H, k = 1 - Math.exp(-s.dt * 6), thrown = fast > 0.5;
      rects.forEach(function (r, i) {
        var y = r.y - s.cur, h = uHeap[i], R = r.R, onScreen = y > -R && y < H + R;
        if (MODE === 0) {
          // arrives as a cloud, stays as a pile, leaves on the wind
          var want = Math.max(ramp(H * 0.8, H * 1.04, y), 1 - ramp(-H * 0.28, H * 0.12, y));
          if (thrown && onScreen) { r.rel = Math.min(r.rel, want); shared.uSnap.value = 1; } else r.rel += (want - r.rel) * k;
          if (y > H * 1.3 || y < -H * 0.6) r.rel = 1;
          h.set(r.x, y, R, Math.min(r.rel, 1));
          setShadow(shadows[i], r.x, y, R, 0.26 * (1 - r.rel), W, H);
          if (r.rel > 0.02 && r.rel < 0.95 && y < H * 0.5 && !out.puff && !thrown) out.puff = { x: r.x, y: y - R * 0.25, col: r.col, amt: Math.sin(r.rel * Math.PI) };
        } else {
          // pour: scrolling starts it, then it runs on its own clock
          var tgt = y < H * 0.86 ? 1 : 0;
          if (y > H * 1.15) r.p = 0;
          else if (tgt && thrown && onScreen) { r.p = 1; shared.uSnap.value = 1; }
          else if (tgt) r.p = Math.min(1, r.p + s.dt / 3.2);
          else r.p = Math.max(0, r.p - s.dt * 0.9);
          var sc = 0.2 + 0.8 * Math.pow(r.p, 0.4);
          h.set(r.x, y, R * sc, r.p);
          setShadow(shadows[i], r.x, y, R * sc, 0.26 * Math.min(1, r.p * 3), W, H);
        }
      });
    }

    // ---------- the handful: one set of grains, the whole page ----------
    // A pile is whole while it sits between 30% and 80% of the screen height. It lifts as it nears the top,
    // the handful runs down the rail, and it lands as the next pile comes in at the bottom.
    var LIFT1 = 0.14, LIFT0 = 0.30, FORM1 = 0.80, FORM0 = 0.97, EMBER = [0.83, 0.28, 0.11];
    // The same grains land as all five piles, so each stop turns the heap a different way round and gives it its own
    // slope and spread: cadmium as it comes, graphite low and wide (it cakes), sienna steep, cerulean fine, phthalo full.
    var SHAPE = [{ yaw: 0, hk: 1, rk: 1 }, { yaw: 2.2, hk: 0.64, rk: 1.13 }, { yaw: 4.1, hk: 1.22, rk: 0.86 }, { yaw: 1.2, hk: 0.84, rk: 1.04 }, { yaw: 3.2, hk: 1.08, rk: 0.93 }];
    var aSm = 1, burn = 0, snapI = -1, switchT = 9;
    function stepHandful(s) {
      var W = s.W, H = s.H, cur = s.cur, mk = s.marks || {}, narrow = touch || W < 900, um = drawMat.uniforms;
      var lane = rects.length ? rects[0].x : W * 0.13, away = W + 120;
      var band = mk.band || [s.windRect.top + s.windRect.h * 0.45, s.windRect.top + s.windRect.h * 0.85], bandC = (band[0] + band[1]) / 2;
      var E = { kind: 'ember', x: s.emberPage[0] + 4, y: s.emberPage[1] + H * 0.075, col: EMBER, R: 80 };   // it falls out of the full stop: it starts just under it, clear of the last letters
      var AIR = { kind: 'air', x: W * 0.5, y: bandC, col: [0.74, 0.3, 0.12], R: 120 };
      var END = { kind: 'end', x: s.footerPage[0], y: s.footerPage[1], col: EMBER, R: 80 };
      var seq = [E].concat(rects, [AIR, END]);
      // the scroll position at which a stop lets go, and at which the next one has the handful
      function leaveAt(st) { return st.kind === 'ember' ? H * 0.1 : st.kind === 'air' ? st.y - H * 0.3 : st.y - H * 0.22; }
      function arriveAt(st) { return st.kind === 'end' ? Math.min(st.y - H * 0.86, (s.maxCur || 1e9) - H * 0.03) : st.kind === 'air' ? st.y - H * 0.62 : st.y - H * 0.86; }
      var i = 0; while (i < seq.length - 2 && cur >= arriveAt(seq[i + 1])) i++;
      var A = seq[i], B = seq[i + 1], s0 = leaveAt(A), s1 = Math.max(s0 + 40, arriveAt(B)), t = clamp01((cur - s0) / (s1 - s0));

      // the way from A to B, as x against page y
      var pts;
      if (narrow) {
        // no rail on a phone: the handful leaves by the right edge and comes back in for the next pile
        var L = B.y - A.y, out1 = Math.min(L * 0.3, H * 0.45);
        pts = A.kind === 'air' ? [[A.y, away], [B.y - H * 0.3, away], [B.y, B.x]] : B.kind === 'air' ? [[A.y, A.x], [A.y + out1, away], [B.y, away]] : [[A.y, A.x], [A.y + out1, away], [B.y - out1, away], [B.y, B.x]];
      } else if (A.kind === 'ember') pts = [[A.y, A.x], [A.y + H * 0.1, A.x - W * 0.03], [A.y + H * 0.42, lane], [B.y, B.x]];   // down out of the ember, across under the headline, into the rail
      else if (B.kind === 'air') pts = [[A.y, A.x], [B.y, W * 0.32]];
      else if (A.kind === 'air') {
        var ft = mk.footTop || B.y - H * 0.6, at = mk.apprTop || A.y + H * 0.3;
        pts = [[A.y, W * 0.4], [at + H * 0.06, lane], [ft - H * 0.03, lane], [ft + H * 0.2, W * 0.83], [B.y - H * 0.13, B.x + W * 0.05], [B.y, B.x]];   // rail, then across the gap above the last headline and down its open side
      } else if (mk.pinTop && A.y < mk.pinTop && B.y > mk.pinTop && !s.bottle) pts = [[A.y, A.x], [mk.pinTop - H * 0.1, -260], [mk.pinTop + mk.pinLen + H * 0.92, -260], [B.y, B.x]];   // no bottle to pour into: the full-screen frame is left alone
      else pts = [[A.y, A.x], [B.y, B.x]];
      var pin5 = A.kind === 'pile' && B.kind === 'pile' && mk.pinTop && A.y < mk.pinTop && B.y > mk.pinTop;
      // out of the ember it drops quickly (so it is clear of the headline within a few hundred px of scroll), everywhere else it eases both ways
      var prog = A.kind === 'ember' ? ease(t) * 0.42 + t * (2 - t) * 0.58 : ease(t);
      var cyPage = A.y + (B.y - A.y) * prog, cx = route(pts, cyPage), cyS = cyPage - cur;
      // The fifth project: while its picture has the whole screen, the handful goes into the open bottle as cerulean
      // and comes back out of it as phthalo green.
      var bt = pin5 ? s.bottle : null, pour = 0, pourIn = 0, bq = 0;
      if (bt) {
        bq = bt.p / (bt.span || 1);   // 0 to 1 over the part of the hold the bottle is on screen for (all of it on a desktop, the first beat on a phone)
        pour = ramp(0.2, 0.85, bt.gr) * (1 - ramp(0.84, 1, bq));
        cx += (bt.x - cx) * pour; cyS += (Math.max(H * 0.1, bt.y - H * 0.05) - cyS) * pour;
        pourIn = ramp(0.03, 0.26, bq) * (1 - ramp(0.6, 0.8, bq));
      }
      shared.uCarrier.value.set(cx, Math.max(H * 0.08, Math.min(H * 0.92, cyS)));
      api.dbg = { leg: i, from: A.kind, to: B.kind, t: +t.toFixed(3), x: Math.round(cx), y: Math.round(cyS), s0: Math.round(s0), s1: Math.round(s1) };
      shared.uCarrierOn.value = 1;
      var grow = (A.kind === 'ember' ? 0.5 + 0.5 * ramp(0.04, 0.3, t) : 1) * (1 - 0.5 * pour);
      shared.uSpread.value.set((narrow ? 0.42 : 0.5) * grow, (narrow ? 0.42 : 0.7) * grow);
      shared.uJit.value = narrow ? 90 : 135;

      // which pile the grains belong to, and how much of it is let go
      var near = t < 0.5 ? A : B, sy = near.y - cur, want = 1;
      if (near.kind === 'pile') want = Math.max(ramp(H * FORM1, H * FORM0, sy), 1 - ramp(H * LIFT1, H * LIFT0, sy));
      var thrown = fast > 0.5, snapped = null;
      if (thrown) {
        // thrown past: whichever pile is on screen is simply there, finished
        var bd = 1e9;
        rects.forEach(function (r) { var y = r.y - cur, d = Math.abs(y - H * 0.55); if (y > -r.R * 0.5 && y < H + r.R * 0.5 && d < bd) { bd = d; snapped = r; } });
      }
      if (snapped) {
        near = snapped; sy = near.y - cur; aSm = 0; shared.uSnap.value = 1;
        if (snapI !== near.i) { snapI = near.i; switchT = 0; }
      } else { snapI = -1; aSm += (want - aSm) * (1 - Math.exp(-s.dt * 5)); }
      switchT += s.dt;
      var shp = near.kind === 'pile' ? SHAPE[near.i % 5] : SHAPE[0];
      if (aSm > 0.9 || snapped) { yawOff = shp.yaw; shared.uHk.value = shp.hk; }   // only ever changed while the grains are in the air
      uHeap[0].set(near.x, sy, near.R * shp.rk, aSm);

      // colour: finished changing before the pile lands
      var cA = A.col, cB = B.col;
      if (snapped) { cA = cB = near.col; }
      um.uColA.value.set(cA[0], cA[1], cA[2]); um.uColB.value.set(cB[0], cB[1], cB[2]); um.uColT.value = bt ? ramp(0.42, 0.6, bq) : pin5 && cur > mk.pinTop + mk.pinLen * 0.2 ? 1 : ramp(0.2, 0.66, t);   // in the bottle it changes while nobody can see it, and it never changes back

      // the wind section: the handful comes apart and rides the air in the open band, then gathers again
      var airOn = B.kind === 'air' ? ramp(0.45, 0.92, t) : A.kind === 'air' ? 1 - ramp(0.05, 0.32, t) : 0;
      shared.uAllAir.value = airOn;
      shared.uBand.value.set(band[0] - cur, band[1] - cur);
      um.uAirMix.value = B.kind === 'air' ? ramp(0.3, 0.8, t) : A.kind === 'air' ? 1 - ramp(0.12, 0.5, t) : 0;   // five pigments in the wind, then one colour again for the way home

      // the end: once the footer's full stop is on screen, the handful goes into it and the ember flares
      var fsy = s.footerPage[1] - cur, burning = A.kind === 'air' && t > 0.6 && fsy > 0 && fsy < H * 0.94 && !thrown;
      burn = clamp01(burn + (burning ? s.dt / 2.6 : -s.dt / 1.1));
      if (pourIn > 0.001) { shared.uPull.value = pourIn; shared.uPullAt.value.set(bt.x, bt.y + 8); shared.uPullBias.value.set(0, -H * 0.15); um.uHot.value = 0; }
      else { shared.uPull.value = ease(clamp01(burn * 1.5)); shared.uPullAt.value.set(s.footerPage[0], fsy); shared.uPullBias.value.set(W * 0.085, -H * 0.17); um.uHot.value = 1; }
      out.heat = Math.sin(clamp01(burn * 1.15) * Math.PI) * 0.9;

      var g = A.kind === 'ember' ? ramp(0.0, 0.1, t) : 1;   // the hero stays as it is until you scroll
      if (narrow && mk.pinTop) g *= 1 - ramp(mk.pinTop + mk.pinLen * 0.36, mk.pinTop + mk.pinLen * 0.43, cur) * (1 - ramp(mk.pinTop + mk.pinLen + H * 0.3, mk.pinTop + mk.pinLen + H * 0.5, cur));   // on a phone it is out of sight while the journal panel has the screen
      g *= 1 - ramp(0.62, 1, burn);
      if (snapped) g *= ramp(0.02, 0.12, switchT);
      um.uGlobal.value = g;
      um.uFreeA.value = 1 - fast;
      setShadow(shadows[0], near.x, sy, near.R, 0.26 * (1 - aSm) * (near.kind === 'pile' ? 1 : 0) * (snapped ? ramp(0.02, 0.12, switchT) : 1), W, H);
      if (!thrown && aSm > 0.02 && aSm < 0.95 && near.kind === 'pile' && sy < H && sy > 0) out.puff = { x: near.x, y: sy - near.R * 0.25, col: near.col, amt: Math.sin(aSm * Math.PI) };

    }

    var api = { measure: measure, step: step, count: count, mode: mode, dbg: null, shadowScene: shadowScene, setDpr: function (d) { drawMat.uniforms.uDpr.value = d; }, shadowPass: function (on, d) { drawMat.uniforms.uSP.value = on ? 1 : 0; drawMat.uniforms.uDpr.value = d; } };
    return api;
  }
  SfumoDust.paint = paint;
  window.SfumoDust = SfumoDust;
})();
