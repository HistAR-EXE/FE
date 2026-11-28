import type {Point} from './worldModel'
import {getM2SurfaceTarget} from './m2WorldExpansion'
export type LivingZone='L1-C'|'L2-B'|'L2-C'|'L3-B'|'L3-C'
export const isLivingZone=(zone:string):zone is LivingZone=>['L1-C','L2-B','L2-C','L3-B','L3-C'].includes(zone)
export const kitchenLidApproach:[number,number]=[.5,-2]
export const livingSpaces:Record<LivingZone,{title:string;goal:string;targets:{id:string;label:string;at:Point;approach:Point;description:string;action:string;requires?:string;payoff:string}[]}>= {
 'L1-C':{title:'Bếp Hoàng Cầm · cảnh bếp chủ đề',goal:'Từ gạo và nước tới một bữa cơm',targets:[
  {id:'A02_PREPARE',label:'Vo gạo bên bàn chuẩn bị',at:[-1.4,-1],approach:[-1,-.5],description:'Gạo, nước và công sức từ xóm lao động gặp nhau ở bàn bếp.',action:'Vo gạo, đặt nồi',payoff:'Nồi đã được đưa tới bếp. Người làm bếp tiếp tục chuẩn bị bữa ăn.'},
  {id:'A02_SMOKE',label:'Theo rãnh dẫn khói',at:[.45,-2.45],approach:kitchenLidApproach,description:'Mô hình minh họa đưa khói qua rãnh và các khoang trước khi tản ra. Đây là diễn giải nguyên lý, không phải thiết kế để sử dụng.',action:'Mở cửa quan sát rãnh khói',requires:'A02_PREPARE',payoff:'Khói trong mô hình đi qua các khoang thấp. Kỹ thuật và đời sống gắn với nhau trong một bữa ăn.'}]},
 'L2-B':{title:'Khu hội họp và ghi chép · cảnh sinh hoạt chủ đề',goal:'Đối chiếu sổ phân công và mở lá thư gửi tương lai',targets:[
  {id:'L2B_RECORDS',label:'Bàn họp gỗ và sổ phân công',at:[-.76,.075],approach:[-.5,1],description:'Sổ tay và sơ đồ trên bàn họp tầng 2 ghi lại lịch phân công giữa tổ đào hầm, gian bếp, trạm chăm sóc và nguồn nước.',action:'Đối chiếu sổ phân công',payoff:'Các đầu việc rời rạc đã hiện ra trong một nhịp tổ chức chặt chẽ của đời sống ngầm.'},
  {id:'L2B_LETTER',label:'Phong thư gửi tương lai bên đèn dầu',at:[1.51,-1.20],approach:[1.5,-.5],description:'Bên cạnh sổ công việc là mảnh thư hư cấu giáo dục ghi lại ước nguyện bình yên của những người sống dưới lòng đất năm 1967.',action:'Mở mảnh thư gửi tương lai',requires:'L2B_RECORDS',payoff:'Mảnh thư đã mở. Bạn có thể lưu lại lời nhắn suy ngẫm của chính mình vào sổ ký ức (Hoạt động A21).'}]},
 'L2-C':{title:'Một khoảng nghỉ · cảnh sinh hoạt chủ đề',goal:'Dành lại một chỗ nghỉ giữa các vật dụng',targets:[
  {id:'A13_BELONGINGS',label:'Cất túi lên kệ',at:[-1.25,-.55],approach:[-.5,-.5],description:'Một chiếc túi, bát và đôi dép chia sẻ khoảng trống nhỏ. Trong câu chuyện hư cấu này, người sửa đồ giữ lối cạnh chiếu cho người vừa trở về từ công việc. Đồ dùng và nhân vật là phục dựng giáo dục.',action:'Cất túi lên kệ',payoff:'Lối cạnh chiếu đã thoáng. Người đang nghỉ có thêm một khoảng nhỏ để duỗi chân.'},
  {id:'A13_REST',label:'Trải lại mép chiếu',at:[1.5,-1.5],approach:[1,-1],description:'Một chỗ nghỉ cần khô ráo, gọn gàng và yên tĩnh. Không gian mẫu không khẳng định phòng nghỉ nằm cố định ở tầng này.',action:'Trải lại mép chiếu',requires:'A13_BELONGINGS',payoff:'Mép chiếu đã hạ xuống, chỗ ngả lưng đã gọn. Một khoảng lặng giữa nhịp sinh hoạt.'}]},
 'L3-B':{title:'Một chỗ chăm sóc · cảnh quân y chủ đề',goal:'Chuẩn bị vật dụng, rồi hỗ trợ người chăm sóc',targets:[
  {id:'A15_CLOTH',label:'Bàn chuẩn bị khăn và nước',at:[-1.4,-1],approach:[-.5,-.5],description:'Chỉ còn hai chiếc khăn gấp cạnh chậu nước. Trên dây sát vách, những chiếc vừa giặt đang hong để dùng lại. Hãy lấy một chiếc khăn khô đặt lên khay.',action:'Đặt khăn sạch lên khay',payoff:'Người quân y khẽ gọi: “Mang khay sang đây giúp tôi. Đi chậm thôi, có người đang ngủ.”'},
  {id:'A15_CARE',label:'Đưa khay tới người chăm sóc',at:[1.91,-1.56],approach:[1.5,-1],description:'Đưa khay đến chiếc bàn nhỏ sát chỗ người quân y đang ngồi. Dưới tấm bạt vá, người quân y ngồi thấp bên người đang nghỉ. Cách kê giường và số vật dụng trong cảnh là phục dựng diễn giải.',action:'Đưa khay, nhường lối',requires:'A15_CLOTH',payoff:'Người quân y đón khăn: “Cảm ơn. Để phần nước trong ca cho chị ấy lúc tỉnh dậy nhé.”'}]},
 'L3-C':{title:'Nguồn nước và đời sống · hồ sơ diễn giải',goal:'Đưa nước tới bếp và nơi chăm sóc',targets:[
  {id:'A14_WATER',label:'Múc nước từ chum dự trữ',at:[-1.3,-1.2],approach:[-.5,-1],description:'Nước kéo lên từ giếng ngầm được đổ vào chum để lắng và dự trữ. Giếng phải đào dưới lòng đất vì giếng trên mặt dễ bị đầu độc hoặc gài bẫy; một giếng ngầm ở khu Bến Dược được ghi nhận sâu khoảng 15 m. Vị trí giếng, chum và đồ vật trong phòng là phục dựng diễn giải.',action:'Múc nước vào gàu',payoff:'Gàu đã có nước. Một nguồn phải đáp ứng nhiều nhu cầu trong ngày.'},
  {id:'A14_SHARE',label:'Chia nước cho hai nhu cầu',at:[1.3,-1.9],approach:[.5,-1.5],description:'Bếp cần nước, nơi chăm sóc cũng cần nước. Mô hình không mô phỏng chất lượng nước hoặc hướng dẫn xử lý y tế.',action:'Rót vào hai bình bếp và chăm sóc',requires:'A14_WATER',payoff:'Hai bình đã đầy: một cho bếp, một cho nơi chăm sóc. Nước nối những hoạt động tưởng như riêng rẽ.'}]},
}
export const livingTarget=(id:string)=>Object.values(livingSpaces).flatMap(s=>s.targets).find(t=>t.id===id)??getM2SurfaceTarget(id)
/** Presentation-only actions. Never canonical evidence, a foundation or a queued reward. */
export function performLivingAction(done:string[],id:string):string[]{const target=livingTarget(id);return !target||done.includes(id)||(target.requires&&!done.includes(target.requires))?done:[...done,id]}
/** Furniture footprints shared by the walk grid and the room builder (x0,x1,z0,z1). Reconstructed staging only. */
export const livingBlockers:Record<LivingZone,[number,number,number,number][]>={
 'L1-C':[[-1.95,-.95,-1.4,-.6],[.8,2.25,-2.75,-1.9],[-3,-2.35,-2.6,-.2],[2.3,3,-1.3,-.4],[-1.45,-.55,-2.85,-2.05],[-3,-2.2,.2,1.3],[1.5,2.2,-1.95,-1.25]],
 'L2-B':[[-1.26,-.26,-2.36,.33],[-1.67,.15,-2.09,-.25],[1.18,2.57,-1.90,-.99]],
 'L2-C':[[-3,-1.15,-2.5,-.95],[-2.6,-1.6,-.4,.3],[-.7,2.3,-2.95,-2.05],[1,2.3,-1.9,-1.1],[2.3,3,-.6,.9]],
 'L3-B':[[-1.95,-.95,-1.4,-.6],[.6,2.6,-2.6,-1.65],[-3,-2.35,-2.6,-.2],[1.65,2.70,-1.74,-1.30],[1.95,3,-.85,1.35],[-3,-.78,.55,1.35],[-3,-1.85,-.2,.5],[-.35,.45,-2.75,-1.1]],
 'L3-C':[[-1.9,-.7,-1.8,-.65],[.7,2,-2.6,-1.6],[-3,.5,-3,-2.35],[2.35,3,-1.5,.9],[.95,1.98,-.05,1.35],[-2.8,-1.45,.4,1.35],[2,3,-3,-2.2]],
}
/** Room floor (x ±2.75, z −2.6…1.3), the low entry passage (|x| ≤ 0.3) and the T-shaped vestibule with its side doors. */
export function livingWalkable([x,z]:Point,zone?:LivingZone){
 const room=Math.abs(x)<=2.75&&z>=-2.6&&z<=1.3,entry=Math.abs(x)<=.3&&z>=1.3&&z<=3,vestibule=Math.abs(z-3)<=.26&&Math.abs(x)<=1.25
 if(!(room||entry||vestibule))return false
 return !(zone?livingBlockers[zone]:[]).some(([x0,x1,z0,z1])=>x>=x0&&x<=x1&&z>=z0&&z<=z1)
}
