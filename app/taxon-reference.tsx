import {ExternalLink} from 'lucide-react'
import {taxa} from './taxa'

// Link to public taxon pages only. No observation IDs, embeds, external
// images, or API calls from the visitor's browser.
export function TaxonReference({record}:{record:string}){
  const match=taxa.get(record)
  if(!match)return null
  return <a className="taxon-reference" target="_blank" rel="noreferrer"
    href={'https://www.inaturalist.org/taxa/'+match.id}>
    <span>Compare on iNaturalist <ExternalLink aria-hidden="true"/></span>
    <em>{match.name}</em>
  </a>
}
