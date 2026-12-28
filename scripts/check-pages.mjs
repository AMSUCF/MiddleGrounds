import assert from 'node:assert/strict'
import {readFileSync,readdirSync,statSync} from 'node:fs'

const root='dist/'
const listing=readdirSync(root,{recursive:true}).map(name=>name.replaceAll('\\','/')).filter(file=>statSync(root+file).isFile())
const calls=JSON.parse(readFileSync('app/birds/recordings.json','utf8'))
for(const code of Object.keys(calls)){
  const file='calls/'+code+'.mp3'
  assert.ok(listing.includes(file)&&readFileSync(root+file).equals(readFileSync('public/'+file)),file)
}
// Accept only the still-image pixel chunks. EXIF, XMP, GPS-bearing metadata
// and bytes appended after the RIFF container must never reach Pages.
function checkPhoto(file){
  const b=readFileSync(root+file)
  assert.equal(b.toString('ascii',0,4),'RIFF',file)
  assert.equal(b.toString('ascii',8,12),'WEBP',file)
  assert.equal(b.readUInt32LE(4)+8,b.length,file)
  let i=12,pixels=0
  for(;i<b.length;){
    assert.ok(i+8<=b.length,'Truncated image header in '+file)
    const tag=b.toString('latin1',i,i+4),size=b.readUInt32LE(i+4)
    assert.ok(['VP8 ','VP8L','VP8X','ALPH'].includes(tag),'Unexpected metadata in '+file)
    assert.ok(size>0&&i+8+size<=b.length,'Bad image chunk in '+file)
    if(tag==='VP8X'){
      assert.ok(i===12&&size===10,'Bad extended WebP header in '+file)
      // Only the alpha bit may be set. Reject metadata and animation flags
      // even if a malformed file omits the corresponding chunk.
      assert.ok((b.readUInt32LE(i+8)&~0x10)===0,'Unexpected WebP flags in '+file)
    }
    if(size%2)assert.equal(b[i+8+size],0,'Bad WebP padding in '+file)
    if(tag==='VP8 '||tag==='VP8L')pixels++
    i+=8+size+(size%2)
  }
  assert.equal(i,b.length,file)
  assert.equal(pixels,1,file)
}
for(const file of listing){
  if(file.endsWith('.webp'))checkPhoto(file)
  if(file.startsWith('calls/')){
    assert.ok(Object.keys(calls).some(code=>file==='calls/'+code+'.mp3'),'Unexpected audio '+file)
    continue
  }
  assert.ok(/^(index\.html|favicon\.svg|(current|base)\.webp|field\/[\w-]+\.webp|assets\/[\w.-]+\.(woff2|webp|js|css))$/.test(file),'Unexpected Pages file '+file)
  if(/\.(html|js|css)$/.test(file)){
    const text=readFileSync(root+file,'utf8')
    // No direct station lookup, soundscape links or numbered attribution.
    assert.ok(!/birdweather\.com|\/soundscapes\/|\bstation(?:\s+id)?\s*[:#·]?\s*\d{3,}|\bBirdWeather\s*[·#]?\s*\d{3,}/i.test(text),
      'Station details in Pages asset '+file)
    assert.doesNotMatch(text,/owner[ -](?:verified|confirmed)|2019 (?:list|plan|schedule)|drawing\.webp|legend\.txt/i,file)
    assert.doesNotMatch(text,/PXL_20\d+|\/api\/(photo|journal)|reference-\d\.webp|[A-Z]:\\\\Users\\\\/i,file)
  }
}
const html=readFileSync(root+'index.html','utf8')
for(const [,url] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  assert.ok(url.startsWith('./')&&listing.includes(url.slice(2)),'Expected a relative Pages asset '+url)
}
for(const file of ['current.webp','base.webp','favicon.svg',...readdirSync('public/field').map(f=>'field/'+f)]){
  assert.ok(listing.includes(file),'Missing '+file)
}
assert.ok(!listing.some(file=>/\.(mp4|webm|mov)$/i.test(file)),'Unexpected video in the public site')
console.log('Pages package checked. '+listing.length+' static files.')
