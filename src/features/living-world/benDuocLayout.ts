import type {Point,Target} from './worldModel'

/** Compressed interpretive layout, not a measured site plan. Shared by navigation and rendering. */
export const benDuocTargets:Target[]=[
 {id:'MEMORIAL_HALL',label:'Chính điện · Tổ quốc ghi công',at:[0,-12],approach:[0,-8],description:'Chính điện đặt bàn thờ Tổ quốc và tượng Chủ tịch Hồ Chí Minh; hai bên dành cho việc tưởng nhớ đồng bào, chiến sĩ đã hy sinh. Phần tượng và trang trí trong mô hình là diễn giải hình khối, chưa phải bản số hóa hiện vật.'},
 {id:'MEMORIAL_READ',label:'Nhà văn bia · thơ về Củ Chi',at:[0,4],approach:[0,2.5],description:'Bia trong bản dựng hiển thị đoạn thơ “Về Củ Chi” của Đỗ Xuân Thu theo nội dung người dùng cung cấp. Đây là nội dung bổ sung, không phải văn bia gốc “Đời đời ghi nhớ” của Viễn Phương ngoài thực địa. Chọn bản đọc phóng lớn để xem thuận tiện.'},
 {id:'MEMORIAL_FLOWERS',label:'Dâng hoa tưởng niệm',at:[-2,-9],approach:[-2,-8],description:'Đặt hoa bằng một cử chỉ tự nguyện tại bàn tưởng niệm trong chính điện.'},
 {id:'MEMORIAL_FRUIT',label:'Dâng quả tri ân',at:[2,-9],approach:[2,-8],description:'Dâng một đĩa quả tại bàn tưởng niệm. Đây là lựa chọn tự nguyện, không tính điểm.'},
 {id:'MEMORIAL_INCENSE',label:'Thắp hương tưởng niệm',at:[0,-9.8],approach:[0,-9],description:'Thắp nén hương mô phỏng và dành một khoảng lặng. Bạn có thể kết thúc bất cứ lúc nào.'},
 {id:'MEMORIAL_BOOK',label:'Sổ tưởng niệm',at:[5.8,-7.6],approach:[5.5,-7],description:'Viết lời tri ân hoặc một điều muốn làm cho cộng đồng. Sổ riêng chỉ lưu trên thiết bị này, có thể sửa và xóa.'},
 {id:'MEMORIAL_QUIET',label:'Dừng lại yên lặng',at:[5,1],approach:[5,2],description:'Dành một khoảng yên lặng dưới bóng cây, tự chọn thời gian ở lại.'},
 {id:'MEMORIAL_TOWER',label:'Tháp chín tầng',at:[-10,-3],approach:[-7.5,-1],description:'Tháp chín tầng là một điểm nhấn kiến trúc của quần thể Bến Dược. Trong bản dựng, bạn tham quan từ sân; chưa có lối lên tháp.'},
 {id:'MEMORIAL_GATE',label:'Cổng tam quan Bến Dược',at:[0,9],approach:[0,7],description:'Cổng ba lối với cột tròn và mái ngói cong theo kiến trúc truyền thống. Quần thể được khởi công năm 1993, khánh thành giai đoạn đầu năm 1995.'},
]
export function benDuocHeight(x:number,z:number){return Math.abs(x)<8.5&&z< -5?Math.min(.53,(-z-5)*.3534):0}
export function benDuocWalkable([x,z]:Point){
 if(Math.abs(x)>14||z>11||z< -14)return false
 if(Math.abs(x)>8.5&&z< -6)return false
 if(Math.abs(x)<3.4&&z< -10.5)return false
 if(Math.abs(x)>7.8&&z< -6.5)return false
 if(Math.abs(x)<1&&Math.abs(z-4)<.6)return false
 if(Math.abs(x+10)<2.4&&Math.abs(z+3)<2.4)return false
 if(Math.abs(x-5)<1.1&&Math.abs(z-1)<.5)return false
 if(Math.abs(x-5.8)<.75&&Math.abs(z+7.6)<.5)return false
 if(Math.abs(x)<.45&&Math.abs(z+9.8)<.45)return false
 if(Math.abs(Math.abs(x)-2)<.65&&Math.abs(z+9)<.45)return false
 for(const px of [-7,-4.7,-2.35,0,2.35,4.7,7])if(Math.hypot(x-px,z+6.6)<.35)return false
 for(const px of [-7,7])for(const pz of [-9.5,-12.5])if(Math.hypot(x-px,z-pz)<.35)return false
 return true
}
