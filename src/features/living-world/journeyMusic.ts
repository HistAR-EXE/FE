type MusicMedia=Pick<HTMLAudioElement,'src'|'loop'|'preload'|'volume'|'play'|'pause'|'load'|'removeAttribute'>
/** One streamed source for the whole mounted journey, independent of scene changes. */
export function createJourneyMusic(media:MusicMedia,url:string){
 media.src=url;media.loop=true;media.preload='none'
 return {play:()=>media.play(),pause:()=>media.pause(),volume:(value:number,dialogue:boolean,memorial:boolean)=>{if(Number.isFinite(value))media.volume=Math.max(0,Math.min(1,value))*(dialogue?.25:memorial?.35:1)},close:()=>{media.pause();media.removeAttribute('src');media.load()}}
}
