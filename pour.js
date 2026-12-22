// A close-up of the last pour. Coordinates are in glass radii. We intersect
// view rays with the rising surface, then shade its displaced normal and foam.
const fragment = `#version 300 es
precision highp float;
uniform float progress;
in vec2 uv;
out vec4 color;

float hash(vec2 p) {
  return fract(52.982 * fract(dot(p,vec2(.06711,.00583))));
}
float foam(vec2 p) {
  vec2 cell = floor(p);
  vec2 q = fract(p) - .5;
  float r = length(q) / (.12+.36*hash(cell));
  return (1.-smoothstep(.75,1.,r)) * (smoothstep(.42,.84,r) +
    1.6*exp(-60.*dot(q+vec2(.1),q+vec2(.1))) - .38);
}
void main(){
  // The canvas covers the top 32% of the glass and the air above it.
  vec2 s = (uv - vec2(.5,.15))*vec2(2.15,3.58);
  float p = progress;
  float t = p*29.;
  float flow = smoothstep(.105,.23,p)*(1.-smoothstep(.74,.92,p));
  vec3 eye = vec3(0.,2.8,6.);
  vec3 ray = normalize(vec3(s.x,s.y*.906,-s.y*.423)-eye);
  float level = mix(-.25,-.108,smoothstep(.1,.88,p));
  vec2 hit = vec2(.14*sin(4.*p),-.04);
  vec3 point;
  float d;
  float wave;
  // Two corrections for the small slope at the impact point.
  float h = level;
  for(int i=0;i<3;i++){
    point = eye+ray*((h-eye.y)/ray.y);
    d = length(point.xz-hit);
    wave = 28.*d-2.*t+.56*sin(point.x*23.+t*.5)+.27*cos(point.z*27.);
    h = level+flow*(.034*sin(wave)*exp(-2.8*d)-.07*exp(-60.*d*d));
  }
  float r = length(point.xz);
  float alpha = 0.;
  vec3 rgb = vec3(0.);
  if(r < 1. && s.y>-.49) {
    vec2 slope = normalize(point.xz-hit)*flow*(.49*cos(wave)*exp(-2.8*d)+.28*exp(-75.*(d-.1)*(d-.1)));
    vec3 normal = normalize(vec3(-slope.x,1.,-slope.y));
    vec3 refl = reflect(ray,normal);
    float spec = pow(max(0.,dot(refl,normalize(vec3(-.32,.55,-1.)))),32.);
    rgb = mix(vec3(.67,.28,.065),vec3(1.,.62,.20),.51+.34*point.x-.26*point.z);
    rgb += vec3(.28,.23,.13)*spec + .016*sin(wave)*flow;
    float bubbles = max(smoothstep(.59,.82,r),flow*(1.-smoothstep(.12,.34,d)));
    vec2 q = point.xz + .015*flow*sin(wave);
    rgb += bubbles*(vec3(.12,.14,.09) + .29*foam(q*26.)+.13*foam(q*66.));
    rgb += .048*hash(gl_FragCoord.xy);
    alpha = smoothstep(.02,.28,p)*(.48+.44*flow)*(1.-smoothstep(.69,.945,r))*smoothstep(-.405,-.27,s.y);
  }
  // Cross section of a tapering stream, with a travelling specular highlight.
  float y = s.y - level*.906 - .016;
  // A moving tip and tail keep the stream continuous even during a slow scrub.
  float head = 3.1*(1.-smoothstep(.015,.125,p));
  float tail = 3.1*(1.-smoothstep(.665,.785,p));
  float radius = (.063+.021*y+.003*sin(y*24.-t*3.))*(.70+.30*flow);
  float x = s.x-hit.x-.11*y*y/(1.+.32*y)-.006*sin(y*10.-t);
  if(y>head-.025 && y<tail && tail>head && abs(x)<radius){
    float u=x/radius;
    vec3 n = vec3(u,0.,sqrt(1.-u*u));
    float spec = pow(max(0.,dot(n,vec3(-.72,0.,.694))),44.);
    vec3 stream = vec3(.79,.38,.11)+vec3(.23,.17,.093)*(-u+.26*sin(17.*y-t))+.46*spec;
    float a = smoothstep(head-.025,head+.055,y)*(1.-smoothstep(.88,1.,abs(u)))
        *smoothstep(0.,.06,tail-y);
    rgb = mix(rgb,stream,a);
    alpha = max(alpha,a);
  }
  color=vec4(rgb,alpha);
}`;

export function prepare(canvas) {
  const gl = canvas.getContext('webgl2',{premultipliedAlpha:false,depth:false,antialias:false,powerPreference:'low-power'});
  if (!gl) return;
  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER,`#version 300 es
    out vec2 uv;
    void main(){
      uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`);
  attach(gl.FRAGMENT_SHADER,fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const uniform = gl.getUniformLocation(program,'progress');
  let previous;
  return {
    draw(progress){
      const width = Math.min(780,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio)));
      if (canvas.width !== width || canvas.height !== Math.round(width/.6)) {
        canvas.width = width;
        canvas.height = Math.round(width/.6);
        gl.viewport(0,0,width,canvas.height);
      } else if (progress === previous) return;
      previous = progress;
      gl.uniform1f(uniform,progress);
      gl.drawArrays(gl.TRIANGLES,0,3);
    },
    dispose(){
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(null);
      gl.deleteProgram(program);
    }
  };
}
