var e=16/9,t={pulseStyle:0,pulseSeconds:8,grid:.7,spacing:.22,waveHeight:1,waveSpeed:1,lights:null,lightSpeed:1,lightSize:.13,trail:1,clouds:1,cloudSpeed:1},n={...t},r=`ocean-settings`;function i(){try{sessionStorage.setItem(r,JSON.stringify(n))}catch{}}function a(){try{let e=JSON.parse(sessionStorage.getItem(r)??`{}`);for(let r of Object.keys(t))Number.isFinite(e?.[r])&&(n[r]=e[r])}catch{}}a();function o(n,r,i=t.spacing){let a=Math.max(n,1),o=Math.max(r,1),s=a<o?.24:.5,c=e*Math.max(a/e,o),l=-(a-c)*s/c;return{alignX:s,alignY:a<=768?1:.5,left:l,right:l+a/c,cell:i*Math.min(1,Math.max(.55,a/o/1.6))}}var s=e=>e<768?20:36,c=(e,t,n)=>t+e()*(n-t),l=(t,n)=>[(t.left-.5)*e*n,(t.right-.5)*e*n];function u(e,t,n){let r=.45/e.cell,i=3.5/e.cell,a=Math.round(r+(i-r)*t()**2.4),[o,s]=l(e,a),[u,d]=[[1,0],[-1,0],[0,1],[0,-1]][Math.floor(t()*4)%4];return{x:Math.round(c(t,o,s)),z:a,dx:u,dz:d,progress:0,age:n,life:c(t,9,22),speed:c(t,.5,1.5)}}function d(e,t,n=Math.random){return Array.from({length:t},()=>u(e,n,c(n,0,8)))}function f(e,t,n,r,i=Math.random,a=1){e.forEach((e,o)=>{for(e.age+=t,e.progress+=t*e.speed*a;e.progress>=1;)if(--e.progress,e.x+=e.dx,e.z+=e.dz,i()<.3){let t=i()<.5?1:-1;[e.dx,e.dz]=[e.dz*t,e.dx*t]}let[s,c]=l(n,e.z);(e.age>e.life||e.x<s-2||e.x>c+2||e.z<.4/n.cell||e.z>5/n.cell)&&Object.assign(e,u(n,i,0));let d=Math.max(.001,Math.min(1,e.age/1.2,(e.life-e.age)/1.2));r.set([e.x+e.dx*e.progress,e.z+e.dz*e.progress,e.dx*d,e.dz*d],o*4)})}function p(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:null}function m(e){e.getExtension(`OES_standard_derivatives`);let t=p(e,e.VERTEX_SHADER,`attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`),n=p(e,e.FRAGMENT_SHADER,`
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform sampler2D img;
uniform vec2 res;
uniform float t, cell, alignX, alignY;
uniform float wt, cloudTime;    // wave and cloud clocks, each with its own speed
uniform float period, style, gridAmt, waveAmt, lsize, trail, cloudAmt;
uniform float seed;             // picks this visit's clouds
uniform int count;
uniform vec4 lights[64];       // xy = position in grid cells, zw = heading scaled by brightness

const float HORIZON = 0.433;   // where sea meets sky in the photo, from the top
const float IMG_ASPECT = 16.0 / 9.0;

// Slope of a sum of travelling sine waves on the water plane
vec2 slope(vec2 w) {
  vec2 s = vec2(0.0);
  vec2 d; float f, a, v;
  d = normalize(vec2( 0.25, 1.0)); f =  5.0; a = 1.00; v = 1.1; s += d * a * cos(dot(w,d)*f + wt*v);
  d = normalize(vec2(-0.60, 1.0)); f =  9.0; a = 0.60; v = 1.6; s += d * a * cos(dot(w,d)*f + wt*v);
  d = normalize(vec2( 0.90, 0.5)); f = 15.0; a = 0.35; v = 2.1; s += d * a * cos(dot(w,d)*f + wt*v);
  d = normalize(vec2(-1.00, 0.2)); f = 23.0; a = 0.20; v = 2.7; s += d * a * cos(dot(w,d)*f - wt*v);
  return s;
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.07; a *= 0.5; }
  return v / 0.9375;
}

void main() {
  // object-fit: cover, matching the current hero image
  vec2 px = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
  float scale = max(res.x / IMG_ASPECT, res.y);
  vec2 size = vec2(IMG_ASPECT * scale, scale);
  vec2 uv = (px - (res - size) * vec2(alignX, alignY)) / size;

  float below = uv.y - HORIZON;
  float sea = smoothstep(0.0, 0.05, below);
  float depth = 0.25 / max(below, 0.004);
  vec2 world = vec2((uv.x - 0.5) * IMG_ASPECT * depth, depth);

  // Fine waves fade out in the distance so they do not shimmer
  float near = smoothstep(0.0, 0.3, below);
  vec2 s = slope(world * 2.2) * waveAmt * sea;

  // Ripple the photo. Squeeze the sea slightly to crop the grid baked into the bottom edge.
  vec2 tuv = uv;
  if (below > 0.0) tuv.y = HORIZON + below * 0.92;
  tuv += s * vec2(0.0035, 0.0055) * (0.15 + near);
  if (below > 0.0) tuv.y = clamp(tuv.y, HORIZON, 0.955);
  vec3 col = texture2D(img, tuv).rgb;
  float lum = dot(col, vec3(0.3, 0.6, 0.1));
  col *= 1.0 + (s.y * 0.07 + s.x * 0.03) * near * (0.5 + lum * 2.0);
  col *= 0.85;

  // Sky: the photo's soft clouds and moon never move, so take a clear column of
  // it as the gradient and draw stars, moon and drifting clouds on top
  vec2 sky = uv * vec2(IMG_ASPECT, 1.0);
  float open = 1.0 - smoothstep(0.34, 0.43, uv.y);
  if (open > 0.0) {
    col = mix(col, texture2D(img, vec2(0.78, uv.y)).rgb * 0.85, open);
    vec2 cellId = floor(sky * 90.0);
    float star = step(0.991, hash(cellId)) * (1.0 - smoothstep(0.08, 0.3, length(fract(sky * 90.0) - 0.5)));
    col += vec3(0.55, 0.62, 0.75) * star * open * (0.5 + 0.5 * sin(t * 0.9 + hash(cellId + 7.0) * 6.28));
  }

  // A sphere lit from behind and to the lower right, so the shadow edge curves like a real phase
  const float R = 0.048;
  vec2 m = sky - vec2(0.315 * IMG_ASPECT, 0.16);
  vec2 q = m / R;
  float rr = length(q);
  float aa = 1.6 / (size.y * R);
  float disc = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, rr);
  // soft halo: tight glow plus a wide faint one
  float out_ = max(rr - 1.0, 0.0);
  col += vec3(0.52, 0.60, 0.78) * (0.10 * exp(-out_ * 3.5) + 0.05 * exp(-out_ * 0.8)) * (1.0 - disc);
  if (disc > 0.0) {
    vec3 n = vec3(q, sqrt(max(1.0 - dot(q, q), 0.0)));
    float seas = smoothstep(0.42, 0.68, fbm(q * 1.7 + 3.1));      // dark plains
    float grain = fbm(q * 6.0 + 11.0);                            // crater speckle
    float albedo = (1.0 - 0.30 * seas) * (0.82 + 0.36 * grain);
    float sun = dot(n, normalize(vec3(0.80, 0.50, -0.22))) + (fbm(q * 9.0) - 0.5) * 0.16;  // ragged shadow edge
    float lit = smoothstep(-0.04, 0.22, sun);
    float limb = 0.80 + 0.20 * n.z;
    vec3 dark = col + vec3(0.040, 0.050, 0.072) * albedo * limb;   // faint earthshine
    vec3 bright = vec3(0.98, 0.95, 0.87) * albedo * limb * (0.92 + 0.30 * smoothstep(0.0, 0.7, sun));
    col = mix(col, mix(dark, bright, lit), disc);
  }

  if (open > 0.0) {
    float toMoon = length(sky - vec2(0.315 * IMG_ASPECT, 0.16));
    for (int layer = 0; layer < 2; layer++) {
      float n = float(layer);
      vec2 c = sky * vec2(1.6 + n, 5.5 + n * 3.0);
      c.x += seed * (13.0 + n * 7.0) - cloudTime * (0.035 + n * 0.05);
      c.y += seed * 3.0 + n * 19.0;
      float shape = fbm(c + 0.6 * vec2(fbm(c * 1.9 + cloudTime * 0.012), fbm(c * 2.3 - cloudTime * 0.009)));
      float cover = smoothstep(0.42, 0.68, shape) * smoothstep(0.0, 0.10, 0.40 - uv.y);
      // pale high clouds, darker ones in front, silvered where they pass the moon
      vec3 tint = mix(vec3(0.21, 0.25, 0.33), vec3(0.055, 0.072, 0.11), n);
      tint += vec3(0.34, 0.37, 0.45) * exp(-toMoon * 6.0) * (1.0 - smoothstep(0.55, 0.85, shape));
      col = mix(col, tint, min(cover * (0.9 - n * 0.2) * cloudAmt, 1.0));
    }
  }

  // Grid on a flat plane just under the surface, bent by the same waves
  float phase = t * 6.28318 / period;
  float breathe = style > 0.5 && style < 1.5 ? 1.0 + 0.14 * sin(phase) : 1.0;
  vec2 g = (world + s * vec2(0.020, 0.030) * depth) / (cell * breathe);
  vec2 fw = max(fwidth(g), vec2(0.0001));
  vec2 dist = abs(fract(g - 0.5) - 0.5) / fw;
  vec2 line = (1.0 - smoothstep(0.0, 1.5, dist)) * (1.0 - smoothstep(0.15, 0.45, fw));
  vec2 halo = exp(-dist * 0.25) * (1.0 - smoothstep(0.06, 0.2, fw));
  float l = max(line.x, line.y) + 0.25 * max(halo.x, halo.y);

  float pulse = 0.65 + 0.35 * sin(phase);
  if (style > 0.5 && style < 1.5) pulse = 0.75;
  if (style > 1.5) pulse = 0.2 + 0.8 * pow(0.5 + 0.5 * sin(phase + depth * 3.0), 3.0);

  float fade = smoothstep(0.02, 0.22, below);
  float underwater = 1.0 - smoothstep(0.25, 0.75, lum);   // bright reflections hide what is beneath
  col += vec3(0.13, 0.83, 0.93) * l * pulse * fade * underwater * gridAmt * 0.55;
  col += vec3(0.02, 0.12, 0.15) * pulse * fade * underwater * gridAmt * 0.25;

  // Gold lights. They share the grid's bent coordinates, so they stay on the lines.
  if (below > 0.02) {
    // at least a pixel or so when far, and still small when near
    float r = max(min(lsize, fw.x * res.y * lsize * 0.075), 1.3 * fw.x);
    float glow = 0.0, core = 0.0;
    for (int i = 0; i < 64; i++) {
      if (i >= count) break;
      vec4 L = lights[i];
      float b = length(L.zw);
      if (b < 0.001) continue;
      vec2 dir = L.zw / b;
      vec2 p = g - L.xy;
      float d2 = dot(p, p);
      float along = dot(p, dir), across = p.x * dir.y - p.y * dir.x;
      float c = exp(-d2 / (r * r));
      float halo = 0.35 * exp(-sqrt(d2) / (r * 2.0));
      float tail = trail > 0.0 && along < 0.0 ? 0.55 * exp(-across * across / (r * r * 0.3)) * exp(along * 2.5 / trail) : 0.0;
      core += c * b;
      glow += (c + halo + tail) * b;
    }
    float vis = smoothstep(0.02, 0.14, below) * mix(1.0, underwater, 0.4);
    col += (vec3(1.0, 0.70, 0.16) * min(glow * 1.5, 1.6) + vec3(0.6, 0.55, 0.35) * min(core, 1.0)) * vis;
  }

  gl_FragColor = vec4(col, 1.0);
}`);if(!t||!n)return null;let r=e.createProgram();return e.attachShader(r,t),e.attachShader(r,n),e.linkProgram(r),e.getProgramParameter(r,e.LINK_STATUS)?r:null}function h(e,t){let r=e.getContext(`webgl`),i=r&&m(r);if(!r||!i)return;r.useProgram(i),r.bindBuffer(r.ARRAY_BUFFER,r.createBuffer()),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),r.STATIC_DRAW);let a=r.getAttribLocation(i,`p`);r.enableVertexAttribArray(a),r.vertexAttribPointer(a,2,r.FLOAT,!1,0,0),r.bindTexture(r.TEXTURE_2D,r.createTexture()),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.LINEAR),r.texImage2D(r.TEXTURE_2D,0,r.RGB,r.RGB,r.UNSIGNED_BYTE,t);let c=e=>r.getUniformLocation(i,e),l={res:c(`res`),t:c(`t`),wt:c(`wt`),cloudTime:c(`cloudTime`),period:c(`period`),style:c(`style`),gridAmt:c(`gridAmt`),waveAmt:c(`waveAmt`),lsize:c(`lsize`),trail:c(`trail`),cloudAmt:c(`cloudAmt`),cell:c(`cell`),alignX:c(`alignX`),alignY:c(`alignY`),seed:c(`seed`),count:c(`count`),lights:c(`lights`)};r.uniform1f(l.seed,Math.random()*100);let u=new Float32Array(256),p=[],h=0,g=0,_=0,v=0,y=0;function b(t){let i=Math.min(window.devicePixelRatio||1,1.5),a=Math.round(e.clientWidth*i),c=Math.round(e.clientHeight*i);(e.width!==a||e.height!==c)&&(e.width=a,e.height=c,r.viewport(0,0,a,c));let m=e=>n[e],v=o(e.clientWidth,e.clientHeight,m(`spacing`)),y=n.lights??s(e.clientWidth);p.length!==y&&(p=d(v,y)),h+=t,g+=t*m(`waveSpeed`),_+=t*m(`cloudSpeed`),f(p,t,v,u,Math.random,m(`lightSpeed`)),r.uniform2f(l.res,a,c),r.uniform1f(l.t,h),r.uniform1f(l.wt,g),r.uniform1f(l.cloudTime,_),r.uniform1f(l.period,m(`pulseSeconds`)),r.uniform1f(l.style,m(`pulseStyle`)),r.uniform1f(l.gridAmt,m(`grid`)),r.uniform1f(l.waveAmt,m(`waveHeight`)),r.uniform1f(l.lsize,m(`lightSize`)),r.uniform1f(l.trail,m(`trail`)),r.uniform1f(l.cloudAmt,m(`clouds`)),r.uniform1f(l.cell,v.cell),r.uniform1f(l.alignX,v.alignX),r.uniform1f(l.alignY,v.alignY),r.uniform1i(l.count,y),r.uniform4fv(l.lights,u),r.drawArrays(r.TRIANGLES,0,3)}let x=window.matchMedia(`(prefers-reduced-motion: reduce)`);function S(e){b(v?Math.min((e-v)/1e3,.1):0),v=e,y=requestAnimationFrame(S)}function C(){cancelAnimationFrame(y),v=0,x.matches||(y=requestAnimationFrame(S))}b(0),e.classList.add(`is-ready`),C(),x.addEventListener(`change`,C),e.addEventListener(`ocean:redraw`,()=>b(0)),window.addEventListener(`resize`,()=>b(0)),e.addEventListener(`webglcontextlost`,()=>{cancelAnimationFrame(y),e.classList.remove(`is-ready`)})}function g(e,t){t.complete&&t.naturalWidth?h(e,t):t.addEventListener(`load`,()=>h(e,t),{once:!0})}export{g as a,n as i,s as n,i as r,t};