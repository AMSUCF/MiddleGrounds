import * as T from 'three'
import type {Parts} from './batch'

// Low white cloud bands, blue overhead and a pale horizon as in the dock
// panorama. Render at infinity so the sky also fills the lake reflection.
export function daylight(scene:T.Scene,{grain,wind}:Parts){
  const material=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,fog:false,
    uniforms:{skyMap:{value:grain},dayTime:wind},
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        vec3 at=mat3(viewMatrix)*position;
        gl_Position=(projectionMatrix*vec4(at,1.)).xyww;
      }`,
    fragmentShader:`
      varying vec3 ray;
      uniform sampler2D skyMap;
      uniform float dayTime;
      void main(){
        vec3 r=normalize(ray);
        float high=max(0.,r.y);
        float sun=max(0.,dot(r,normalize(vec3(-.326,1.,.389))));
        vec3 horizon=vec3(.677,.806,.858);
        vec3 color=mix(horizon,vec3(.116,.394,.736),pow(high,.58));
        vec2 sky=r.xz/(high+.13)*vec2(.071,.104)+vec2(dayTime*.00062,0.);
        vec4 bank=texture2D(skyMap,sky);
        float cap=texture2D(skyMap,sky*1.74).g;
        float billow=.63*bank.r+.21*bank.g+.16*cap;
        float cloud=smoothstep(.43,.648,billow)*smoothstep(.01,.175,high);
        vec3 mist=mix(vec3(.61,.708,.806),vec3(1.,.986,.927),smoothstep(.45,.71,billow));
        color=mix(color,mist,.867*cloud);
        color+=vec3(1.,.854,.661)*(.163*pow(sun,18.)+.694*pow(sun,390.));
        color=mix(color,vec3(.388,.493,.35),.62*(1.-smoothstep(-.14,.03,r.y)));
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const sky=new T.Mesh(new T.SphereGeometry(1,42,28),material)
  sky.frustumCulled=false
  sky.renderOrder=2
  scene.add(sky)
}
