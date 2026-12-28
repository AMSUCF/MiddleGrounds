import {useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {X,ZoomIn,ZoomOut} from 'lucide-react'
import {PhotoDate} from './photo-date'
import {photo} from './model'
export function Modal({children,label,close,photo=false}:{children:ReactNode,label:string,close:()=>void,photo?:boolean}) {
  const ref=useRef<HTMLDialogElement>(null)
  useLayoutEffect(()=>{
    const el=ref.current!
    el.showModal()
    return ()=>el.close()
  },[])
  return <dialog ref={ref} className={photo?'photo-lightbox':''} aria-label={label} onCancel={e=>{e.preventDefault();e.stopPropagation();close()}}
    onClick={e=>{if(e.target===ref.current)close()}}>
    <div className="dialog-in"><button className="circle close" aria-label="Close" onClick={close}><X/></button>{children}</div>
  </dialog>
}


export function PhotoView({id,alt,close}:{id:string,alt:string,close:()=>void}){
  const [large,zoom]=useState(false)
  const viewport=useRef<HTMLDivElement>(null)
  return <Modal label={alt} close={close} photo>
    <div ref={viewport} className="lightbox-scroll">
      <button type="button" className={'lightbox-pixels'+(large?' actual':'')} aria-label={large?'Fit photograph':'Zoom in on photograph'}
        onClick={e=>{
          const rect=e.currentTarget.getBoundingClientRect()
          const x=e.detail?(e.clientX-rect.x)/rect.width:.5,y=e.detail?(e.clientY-rect.y)/rect.height:.5
          zoom(!large)
          requestAnimationFrame(()=>{
            const v=viewport.current
            if(!v)return
            v.scrollLeft=x*v.scrollWidth-v.clientWidth/2
            v.scrollTop=y*v.scrollHeight-v.clientHeight/2
          })
        }}>
        <img src={photo(id)} alt={alt} draggable={false}/>
        <span>{large?<ZoomOut/>:<ZoomIn/>}</span>
      </button>
    </div>
    <div className="lightbox-caption">{alt} · <PhotoDate id={id} long/></div>
  </Modal>
}
