import assert from 'node:assert/strict'
import {readFileSync,readdirSync,statSync} from 'node:fs'

const root='dist/'
const listing=readdirSync(root,{recursive:true}).map(name=>name.replaceAll('\\','/')).filter(file=>statSync(root+file).isFile())
for(const file of listing){
  assert.ok(/^(index\.html|favicon\.svg|walk\.mp4|(drawing|current|base)\.webp|field\/[\w-]+\.webp|assets\/[\w.-]+\.(woff2|webp|js|css))$/.test(file),'Unexpected Pages file '+file)
  if(/\.(html|js|css)$/.test(file)){
    const text=readFileSync(root+file,'utf8')
    assert.doesNotMatch(text,/PXL_20\d+|\/api\/(photo|journal)|reference-\d\.webp|[A-Z]:\\\\Users\\\\/i,file)
  }
}
const html=readFileSync(root+'index.html','utf8')
for(const [,url] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  assert.ok(url.startsWith('./')&&listing.includes(url.slice(2)),'Expected a relative Pages asset '+url)
}
for(const file of ['current.webp','base.webp','drawing.webp','walk.mp4','favicon.svg',...readdirSync('public/field').map(f=>'field/'+f)]){
  assert.ok(listing.includes(file),'Missing '+file)
}
const film=readFileSync(root+'walk.mp4')
assert.ok(film.includes('vide')&&!film.includes('soun')&&!film.includes('com.android.location')&&!film.includes('location.ISO6709'),'Check the video streams and location metadata')
console.log('Pages package checked. '+listing.length+' static files.')
