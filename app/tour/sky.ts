import * as T from 'three'
import {waterY} from './grounds'
import type {Parts} from './batch'

// Project the real shoreline by bearing and angle above the waterline.
// Both the reflection surface and sky use this projection. This keeps
// the far edge of the water mesh from drawing a stripe on the horizon.
export const shorelineLight=`
  uniform sampler2D vista;
  vec3 farWater=vec3(.232,.391,.554);
  vec3 acrossLake(vec3 r,vec3 color){
    float side=atan(r.x,-r.z);
    float elevation=asin(clamp(r.y,-1.,1.))+atan((cameraPosition.y-(${waterY}))/1550.);
    vec2 uv=vec2(.477+.247*side,.24+4.21*elevation);
    float limit=smoothstep(.001,.05,uv.x)*(1.-smoothstep(.946,.999,uv.x));
    float coast=smoothstep(.0,.109,uv.y)*(1.-smoothstep(.799,.997,uv.y));
    vec3 view=mix(farWater,color,smoothstep(-.042,.021,elevation));
    view=mix(view,texture2D(vista,uv).rgb,coast*limit);
    return mix(view,color,smoothstep(295.,518.,cameraPosition.z));
  }
`

// Low white cloud bands, blue overhead and a pale horizon as in the dock
// panorama. Render at infinity so the sky also fills the lake reflection.
export function daylight(scene:T.Scene,{grain,wind,surfaces:{vista}}:Parts){
  const material=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,fog:false,
    uniforms:{vista:{value:vista},skyMap:{value:grain},dayTime:wind},
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        vec3 at=mat3(viewMatrix)*position;
        gl_Position=(projectionMatrix*vec4(at,1.)).xyww;
      }`,
    fragmentShader:`
      varying vec3 ray;
      ${shorelineLight}
      uniform sampler2D skyMap;
      uniform float dayTime;
      void main(){
        vec3 r=normalize(ray);
        float high=max(0.,r.y);
        float sun=max(0.,dot(r,normalize(vec3(-.511,1.,.627))));
        vec3 horizon=vec3(.581,.737,.841);
        vec3 color=mix(horizon,vec3(.102,.224,.526),pow(high,.477));
        vec2 sky=r.xz/(high+.13)*vec2(.071,.104)+vec2(dayTime*.00062,0.);
        vec4 bank=texture2D(skyMap,sky);
        float cap=texture2D(skyMap,sky*1.74).g;
        float billow=.63*bank.r+.21*bank.g+.16*cap;
        float cloud=smoothstep(.491,.684,billow)*smoothstep(.01,.175,high)*(1.-.874*smoothstep(.119,.579,high));
        vec3 mist=mix(vec3(.61,.708,.806),vec3(1.,.986,.927),smoothstep(.45,.71,billow));
        color=mix(color,mist,.867*cloud);
        color+=vec3(1.,.854,.661)*(.147*pow(sun,18.)+.738*pow(sun,430.)+3.67*pow(sun,6000.));
        color=mix(color,vec3(.388,.493,.35),.62*(1.-smoothstep(-.14,.03,r.y)));
        color=acrossLake(r,color);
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
