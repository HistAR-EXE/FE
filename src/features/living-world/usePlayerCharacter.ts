import {useState} from 'react'
import {readPlayerCharacter,savePlayerCharacter,type PlayerCharacter} from './playerCharacter'

export function usePlayerCharacter(owner:string){
 const [selection,setSelection]=useState(()=>({owner,value:readPlayerCharacter(owner)}))
 const value=selection.owner===owner?selection.value:readPlayerCharacter(owner)
 const choose=(next:PlayerCharacter)=>{savePlayerCharacter(owner,next);setSelection({owner,value:next})}
 return {value,choose}
}
