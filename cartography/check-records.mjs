import assert from 'node:assert/strict'
import {readdirSync} from 'node:fs'
import {guidePath,viewsFor,visits} from '../app/closeups.ts'
import {bloomMonth,photoDate,photoDays,photoMatcher,stages} from '../app/photos.ts'
import {taxa} from '../app/taxa.ts'

export function checkRecords(catalog,plants,birds){
  // The distant shore and surface textures are materials, not displayed stills.
  const fields=readdirSync('public/field').filter(file=>file!=='vista.webp'&&!file.startsWith('surface-'))
  assert.deepEqual(new Set(fields),new Set([...photoDays.keys()].map(id=>id+'.webp')),'Review dates for every new crop')
  for(const [id,day] of photoDays){
    if(day===null){
      assert.equal(id,'yard-heron','Review unknown date for '+id)
      assert.equal(photoDate(id),'Date unknown')
      continue
    }
    assert.match(day,/^\d{4}-\d{2}-\d{2}$/,id)
    assert.equal(new Date(day).toISOString().slice(0,10),day,id)
  }
  for(const item of catalog){
    const views=viewsFor(item)
    assert.equal(views.length,new Set(views.map(v=>v.id)).size,item.id)
    for(const v of views)assert.ok(photoDays.has(v.id)&&v.alt,v.id)
    if(item.time!==undefined)assert.equal(photoDays.get(item.photo??item.id),'2026-12-22',item.id)
  }
  // A winter leaf photograph, an older bloom and a nursery label are
  // different observations, even when all three refer to the same species.
  const months=id=>viewsFor(catalog.find(item=>item.id===id)).map(v=>bloomMonth(v.id)).filter(Boolean)
  assert.deepEqual(months('pentas'),['12','12','09','07'])
  const pentas=viewsFor(catalog.find(item=>item.id==='pentas'))
  const search=(query,month='')=>photoMatcher(month,query)(pentas,'Pentas','December')
  assert.equal(search(''),pentas[0].id)
  assert.equal(search('Pentas July 2025'),'yard-spicebush-side')
  assert.equal(search('2025-07-22'),'yard-spicebush-side')
  assert.equal(search('SeptEMBER 23, 2026'),'yard-spicebush')
  assert.equal(search('2025','09'),undefined)
  assert.equal(search('December','07'),undefined)
  assert.equal(search('July 2'),undefined)
  assert.equal(search('','07'),'yard-spicebush-side')
  assert.equal(search('swallowtail 2025'),'yard-spicebush-side')
  assert.deepEqual(months('zinnia'),['06','07','07','08','08'])
  const zinnia=catalog.find(item=>item.id==='zinnia')
  const visitIn=query=>photoMatcher('',query)(viewsFor(zinnia),zinnia.name,zinnia.note)
  assert.equal(visitIn('Monarch August 2026'),'yard-monarch')
  assert.equal(visitIn('Monarch 2025'),undefined)
  assert.equal(visitIn('Gulf July 2026'),'yard-gulf')
  assert.deepEqual(months('yellow-alder'),['07','07','11'])
  assert.equal(new Set(visits.map(v=>v.id)).size,visits.length)
  for(const visit of visits){
    const item=catalog.find(item=>item.id===visit.record)
    const views=viewsFor(item)
    assert.ok(views.some(v=>v.id===visit.id),visit.id)
    assert.equal(guidePath(item,visit.id).split('/')[2]??views[0].id,visit.id)
    assert.equal('yard-'+visit.href.split('/')[2],visit.id)
    assert.ok(bloomMonth(visit.id),visit.id)
  }
  assert.deepEqual(months('purple-fans'),['06'])
  assert.deepEqual(months('water-lily'),['04'])
  assert.deepEqual(months('stokes'),['10'])
  for(const id of ['strap','pads','stokes-tag','banana','lavender-buds','lobed','yellow-heads','ripe-berry']){
    assert.deepEqual(months(id),[],id)
  }
  assert.equal(bloomMonth('yard-gulf-silver'),undefined)
  assert.equal(photoDate('yard-cranes-beds','long'),'April 2, 2026')
  assert.equal(photoDate('walk-camellia'),'Dec 23, 2026')
  assert.equal(photoDate('camellia'),'Dec 22, 2026')
  assert.equal(stages.get('yard-owl-verge'),'In bloom')

  for(const [key,ref] of taxa){
    assert.ok(Number.isSafeInteger(ref.id)&&ref.id>0,key)
    assert.match(ref.name,/^[A-Z][a-z]+(?: [a-z]+)?$/,key)
    assert.ok(['genus','species','family','epifamily'].includes(ref.rank),key)
  }
  for(const p of plants){
    const match=taxa.get(p.id)
    if(p.status==='Open'){
      assert.equal(match,undefined,p.id)
      continue
    }
    assert.ok(match,p.id)
    const name=p.latin.split(' ‘')[0].replace(/ sp\.$/,'')
    assert.equal(match.name,name==='Muenchhusia coccinea'?'Hibiscus coccineus':name,p.id)
    assert.equal(match.rank,name==='Fabaceae'?'family':name.includes(' ')?'species':'genus',p.id)
  }
  for(const b of birds)assert.equal(taxa.get(b.code)?.name,b.scientific,b.code)
  for(const id of ['bumble','banded','pair','monarch','zebra','gulf','spicebush','peacock','tiger']){
    assert.ok(taxa.has(id)&&photoDays.has('yard-'+id),id)
  }
  assert.equal(taxa.get('gulf').name,'Dione vanillae')
  assert.equal(taxa.get('pair').rank,'epifamily')
  assert.equal(taxa.get('lilyturf').id,142103) // The other genus Liriope is a jellyfish.
  assert.equal(taxa.get('tiger').rank,'species')
  console.log({photos:fields.length,dated:[...photoDays.values()].filter(Boolean).length,
    bloomRecords:plants.filter(item=>months(item.id).length).length,comparisons:taxa.size})
}
