// Each opening starts with the shared design; navigation and quality preferences persist.
export function createOpeningSettings(saved={}){
 return {...{scale:1,floor:-.83,eye:1.65,measurements:[],start:null},...saved,
  closetConfiguration:3,tubOption:1,hardwareFinish:'bronze'};
}
