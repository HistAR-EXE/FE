import type {RigOptions} from './r2/r2Actors'

export type PlayerCharacter='male'|'female'
type PreferenceStorage=Pick<Storage,'getItem'|'setItem'>
export const playerCharacterKey=(owner:string)=>'timelens-player-character:v1:'+encodeURIComponent(owner)
export function readPlayerCharacter(owner:string,storage?:PreferenceStorage):PlayerCharacter|null{
 try{const value=(storage??localStorage).getItem(playerCharacterKey(owner));return value==='male'||value==='female'?value:null}catch{return null}
}
export function savePlayerCharacter(owner:string,value:PlayerCharacter,storage?:PreferenceStorage):boolean{
 try{(storage??localStorage).setItem(playerCharacterKey(owner),value);return true}catch{return false}
}
/** A present-day visitor keeps this identity and uniform throughout the reconstruction. */
export function playerRigOptions(body:PlayerCharacter):RigOptions{
 return {body,height:body==='female'?1.62:1.74,skin:'#d9a17d',hair:body==='female'?'Hair_Buns':'Hair_SimpleParted',brows:true,hairColor:'#211b19',clothing:{top:'#f36f21',bottom:'#253342',style:'modern',fptUniform:true},sample:true}
}
