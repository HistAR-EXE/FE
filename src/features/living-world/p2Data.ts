import type {Zone} from './worldModel'
// Legacy stage values remain serializable for the 3D console; the player only sees destinations.
export type P2Stage='ERA'|'SITE'|'CONFIRM'
export type P2State={stage:P2Stage;era:string|null;site:string|null}
export const P2_ERAS=[{id:'1967-01',label:'01/1967 · Củ Chi',open:true,note:'Khung tái dựng giáo dục.'}] as const
export const P2_SITES:readonly {id:string;zone:Zone;label:string;open:boolean;note:string}[]=[
 {id:'forest',zone:'S1',label:'Bìa rừng · dấu cửa giữa rừng',open:true,note:'Tìm nắp hầm ngụy trang để xuống địa đạo.'},
 {id:'village',zone:'S2',label:'Xóm nghề · góc lao động',open:true,note:'Nhịp sinh hoạt và nghề truyền thống.'},
 {id:'fields',zone:'S3',label:'Đồng ruộng · nhịp sống đêm trăng',open:true,note:'Khám phá đời sống trên mặt đất.'},
 {id:'community',zone:'S4',label:'Sân sinh hoạt cộng đồng và văn nghệ',open:true,note:'Câu chuyện và sinh hoạt cộng đồng.'},
 {id:'memorial',zone:'S5',label:'Đền tưởng niệm Bến Dược · hiện tại',open:true,note:'Không gian tri ân ở hiện tại.'},
]
export const initialP2=():P2State=>({stage:'SITE',era:null,site:null})
