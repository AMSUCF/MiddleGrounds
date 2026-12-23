import {porch} from './porch'
import {canopy} from './canopy'
import {bankPlanting} from './bank'
import {structures} from './structures'
import {vegetation} from './vegetation'
import {albumDetails} from './album'
import {photographedDetails} from './closeups'

// Each pass starts with the seed from the reviewed scene. Adding a course
// of brick or a new sculpture must not move every plant in the garden.
export const gardenLayers=[
  [2167529303,structures],
  [234605770,vegetation],
  [4042758288,photographedDetails],
  [3100473360,albumDetails],
  [26122023,bankPlanting],
  [2302276,canopy],
  [433744,porch]
] as const
