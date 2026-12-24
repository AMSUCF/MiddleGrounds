import * as T from 'three'
import {movingLight,movingShade} from './cast'

// Framing for the fixed controls in tour.css. The subject belongs in
// the usable space between the area selector and the timeline. Apply an
// off-axis projection so neither the focal plane nor the camera's physical
// clearance changes. A walking dog needs extra space below her feet.
export function playerSpace(width:number,height:number){
  const inset=Math.max(16,Math.min(34,width*.023))
  const top=inset+(width<=590?42:46)
  const bottom=height<=510?84:inset+(width<=590?137:98)
  const heightScale=Math.min(1,Math.max(.521,(height-bottom-top-19)/(.767*height)))
  const center=Math.max(0,(bottom-top)*.5)
  const lift=Math.max(height*.044,Math.min(height*.175,bottom+24-height*.087))
  return {heightScale,center,lift,bottom}
}

export function framePlayer(camera:T.PerspectiveCamera,h:number,walking:boolean,fit:number){
  const w=camera.aspect*h
  const {heightScale,center,lift}=playerSpace(w,h)
  const scale=walking?Math.min(1,Math.max(.82,heightScale+.127)):Math.min(1,heightScale/fit)
  const shift=walking?lift:center
  const left=w*(scale-1)*.5,top=h*(scale-1)*.5+shift
  const last=camera.view
  if(!last?.enabled||last.width!==w||last.height!==h||last.offsetX!==left||last.offsetY!==top){
    camera.setViewOffset(w*scale,h*scale,left,top,w,h)
  }
}

// The frame stays linear until the final print. Preserve the high values of
// sky, reflected water and sunlit petals on devices that can render to HDR.
export function gardenLens(renderer:T.WebGLRenderer,sun?:T.DirectionalLight){
  const lights=movingLight(renderer,sun)
  const gl=renderer.getContext() as WebGL2RenderingContext
  const hdr=!!gl.getExtension('EXT_color_buffer_float')
  const supported=gl.getInternalformatParameter(gl.RENDERBUFFER,hdr?gl.RGBA16F:gl.RGBA8,gl.SAMPLES) as Int32Array|null
  const depth=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,gl.SAMPLES) as Int32Array|null
  const samples=supported?.find(n=>n<=4&&!!depth?.includes(n))??0
  const target=new T.WebGLRenderTarget(1,1,{
    depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
    type:hdr?T.HalfFloatType:T.UnsignedByteType,
    samples,generateMipmaps:false
  })
  target.texture.name='Garden light'
  const screen=new T.Scene()
  const orthographic=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const size=new T.Vector2(),texel=new T.Vector2(),plane=new T.Vector2()
  const uniforms={
    ...lights.uniforms,
    frame:{value:target.texture},depthImage:{value:target.depthTexture},
    clipPlane:{value:plane},texel:{value:texel},focal:{value:0},aperture:{value:0},
    hdr:{value:hdr},exposure:{value:1},field:{value:1}
  }
  const material=new T.ShaderMaterial({
    uniforms,depthWrite:false,depthTest:false,
    vertexShader:`varying vec2 pos;
      void main(){pos=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      uniform sampler2D frame,depthImage;
      uniform vec2 texel,clipPlane;
      uniform float focal,aperture,exposure,field;
      uniform bool hdr;
      varying vec2 pos;
      ${movingShade}
      float viewZ(vec2 p){
        float raw=textureLod(depthImage,p,0.).r;
        return clipPlane.x*clipPlane.y/mix(clipPlane.y,clipPlane.x,raw);
      }
      // Opposing depth samples distinguish a sloped surface from a crease.
      // Ignore distant silhouettes and gaps between unrelated objects.
      float shelter(vec2 offset,float z,float radius){
        float a=z-viewZ(pos+offset*texel),b=z-viewZ(pos-offset*texel);
        float wa=1.-smoothstep(radius*.74,radius*2.7,abs(a));
        float wb=1.-smoothstep(radius*.74,radius*2.7,abs(b));
        float da=a*inversesqrt(a*a+radius*radius),db=b*inversesqrt(b*b+radius*radius);
        return max(0.,da*wa+db*wb-.044);
      }
      float contact(float z,float blur){
        if(z>235.||blur>2.4)return 1.;
        float radius=max(1.,.0029/texel.y);
        float unit=z*texel.y*field*radius;
        float inner=shelter(vec2(radius,0.),z,unit)+shelter(vec2(0.,radius),z,unit);
        float outer=shelter(vec2(1.9,1.9)*radius,z,unit*2.69)+shelter(vec2(1.9,-1.9)*radius,z,unit*2.69);
        float wide=shelter(vec2(5.2,1.8)*radius,z,unit*5.5)+shelter(vec2(-1.8,5.2)*radius,z,unit*5.5);
        float ao=inner*.158+outer*.146+wide*.114;
        return 1.-min(.527,ao)*(1.-smoothstep(.62,2.4,blur))*(1.-smoothstep(90.,235.,z));
      }
      // Circle of confusion from the distance to the subject. The collar
      // of sharp focus includes a whole flower, or the bird's eye and bill.
      // Reject taps in front of the background to keep fine stems and
      // antennae intact. All samples are in the same live 3D image.
      vec3 bokeh(vec3 center,float z,float radius){
        if(radius<.56)return center;
        vec2 d=vec2(1.,0.);
        vec3 sum=center;
        float total=1.;
        float nearSide=step(z,focal);
        vec2 spread=texel*radius;
        for(int i=0;i<22;i++){
          d=mat2(-.737369,.67549,-.67549,-.737369)*d;
          float t=sqrt((float(i)+.49)/22.);
          vec2 p=pos+spread*d*t;
          float there=viewZ(p);
          float frac=1.-focal/there;
          float side=mix(frac,-frac,nearSide);
          // A tap can contribute only if its own circle reaches this
          // pixel. This avoids a light rim around in-focus white petals.
          float reach=smoothstep(.105,.891,side)*aperture;
          float weight=smoothstep(.055,.232,side)*smoothstep(-.65,.65,reach/texel.y-t*radius);
          vec3 color=textureLod(frame,p,0.).rgb;
          sum+=color*weight;
          total+=weight;
        }
        return mix(center,sum/total,smoothstep(.56,1.34,radius));
      }
      void main(){
        float depth=textureLod(depthImage,pos,0.).r;
        float z=clipPlane.x*clipPlane.y/mix(clipPlane.y,clipPlane.x,depth);
        vec3 color=movingShadow(texture2D(frame,pos).rgb,depth);
        float delta=abs(1.-focal/z);
        float radius=min(14.,aperture*smoothstep(.109,.897,delta)/texel.y);
        color=bokeh(color,z,radius)*contact(z,radius);
        // Gentle shoulder above diffuse white. Keep the lift in the
        // green channel of backlit leaves, and detail inside the reds.
        color=max(color*exposure,vec3(0.));
        float luminance=dot(color,vec3(.2126,.7152,.0722));
        float contrast=mix(.814,1.061,smoothstep(.016,.228,luminance));
        color*=contrast;
        if(hdr){
          vec3 over=max(vec3(0.),color-.675);
          color=min(color,vec3(.675))+over/(1.+over*3.077);
        }
        vec2 corner=pos-.5;
        color*=1.035-.244*dot(corner,corner);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }
    `
  })
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),material)
  quad.frustumCulled=false
  screen.add(quad)
  const present=()=>renderer.render(screen,orthographic)
  function render(scene:T.Scene,camera:T.PerspectiveCamera,distance:number,aperture:number,exposure=1,center?:T.Vector3,radius?:number){
    renderer.getDrawingBufferSize(size)
    target.setSize(size.x,size.y)
    texel.set(1/size.x,1/size.y)
    plane.set(camera.near,camera.far)
    // Convert a pixel footprint to world space using the live projection
    // including the portrait crop and the longer macro lenses.
    uniforms.field.value=2/camera.projectionMatrix.elements[5]
    uniforms.exposure.value=exposure
    uniforms.focal.value=distance
    uniforms.aperture.value=aperture
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    lights.update(scene,camera,center,radius)
    present()
  }
  return {present,render,dispose(){
    lights.dispose();target.dispose();quad.geometry.dispose();material.dispose()
  }}
}
