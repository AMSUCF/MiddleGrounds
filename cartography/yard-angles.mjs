import {MathUtils} from 'three'

// Approximate pinhole fits to existing public crops, measured at 640px
// across. x0 and y0 give the optical center after cropping. All
// positions are in drawing units and angles are in degrees.
export const angles={
  Copper:{
    photo:'beds',area:'M',title:'Copper beds',label:'Copper rims',
    eye:[311.31,1194.26,20.86],yaw:8.33,pitch:14.92,roll:2.69,focal:903.65,y0:341.33,height:480,
    note:'Follow the two curved rims into the aisle. The pale tower partly hides the red bench. White flowers come from the crane visit.'
  },
  Wire:{
    photo:'tower',area:'M',title:'Wire grid',label:'Grid',
    eye:[335.07,1131.89,22.36],yaw:13.61,pitch:13.39,roll:-3.97,focal:961.24,y0:321.78,height:480,
    note:'The shorter post ends below the top wire. Look past it toward the terracotta planter and the tiers of the red tower.'
  },
  Elbow:{
    photo:'shoots',area:'T',title:'Inside the L',label:'Elbow',
    eye:[347.02,892.1,24.42],yaw:42.85,pitch:36.68,roll:-7.97,focal:913.07,y0:228.74,height:480,
    note:'Trace the inside corner of the pale bed and the two planted rows. The small mound falls over the near end.'
  },
  Lamp:{
    photo:'loop-edge',area:'T',title:'Path bend',label:'Path bend',
    eye:[430.36,923.98,21.42],yaw:-66.31,pitch:14.6,roll:-19.04,focal:495.99,y0:253.92,height:508,
    note:'The lamp and the low metal arches frame the gap out to the lawn. The garden photo is from another season.'
  },
  Doors:{
    photo:'walk-store',area:'F',title:'The shed doors',label:'Doors',
    eye:[856.724,588.33,20.958],yaw:-140.141,pitch:5.122,roll:-26.814,focal:668.534,x0:328.75,y0:456.18,height:875,
    note:'The ramp and double doors face away from the house. Look up the corner trim to the sloping roof and across to the vent.'
  },
  Table:{
    photo:'walk-potting',area:'F',title:'Potting table',label:'Table',
    eye:[856.858,588.114,22.642],yaw:-116.866,pitch:12.551,roll:.833,focal:759.766,x0:294.34,y0:276.96,height:728,
    note:'The table, stacked pots and corner post face the pool. The paving runs toward the gap behind the shed.'
  }
}
export function lineUp(camera,view){
  const {eye:[x,z,h],yaw,pitch,roll,focal,x0=320,y0,height}=view
  const rad=MathUtils.degToRad
  camera.position.set(x,h,z)
  camera.rotation.set(-rad(pitch),-rad(yaw),rad(roll),'YXZ')
  camera.fov=MathUtils.radToDeg(2*Math.atan(height/(2*focal)))
  camera.setViewOffset(640,height,320-x0,height/2-y0,640,height)
  camera.updateMatrixWorld()
}
