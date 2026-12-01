import a1 from './assets/station-voice/tram_01_chao_mung.mp3?url'
import a2 from './assets/station-voice/tram_02_gioi_thieu_an_mien.mp3?url'
import a3 from './assets/station-voice/tram_03_huong_dan_di_chuyen.mp3?url'
import a4 from './assets/station-voice/tram_04_mo_co_may.mp3?url'
import a5 from './assets/station-voice/tram_05_goi_y_diem_den.mp3?url'
import a6 from './assets/station-voice/tram_06_goi_y_loi_xuong_dia_dao.mp3?url'
import a7 from './assets/station-voice/tram_07_gioi_thieu_diem_tuong_niem.mp3?url'
import a8 from './assets/station-voice/tram_08_chao_don_quay_lai.mp3?url'
import type {StationVoice} from './stationNarrator'
export const stationVoiceUrls:Record<StationVoice,string>={1:a1,2:a2,3:a3,4:a4,5:a5,6:a6,7:a7,8:a8}
export const stationVoiceTitles:Record<StationVoice,string>={1:'Chào mừng đến Trạm thời gian',2:'An Miên · người gác cổng',3:'Làm quen với điều khiển',4:'Cỗ máy thời gian',5:'Chọn điểm đến',6:'Lối xuống địa đạo',7:'Điểm dừng tưởng niệm',8:'Chào mừng trở lại trạm'}
export const stationVoiceText:Record<StationVoice,string>={
 1:'Chào mừng bạn đến với TimeLens! Mình là Chrono, người bạn đồng hành trên hành trình khám phá di sản. Bạn đang đứng tại Trạm thời gian — nơi những câu chuyện của quá khứ bắt đầu mở ra. Phía trước là cỗ máy du hành. Bên kia cánh cổng ấy là những con người, những công việc và những ký ức đang chờ bạn khám phá. Hãy bước lại gần. Hành trình của chúng ta bắt đầu từ đây!',
 2:'Người đang đợi bạn bên bàn điều khiển là An Miên — người gác cổng thời gian. An Miên sẽ giúp bạn làm quen với trạm và chuẩn bị cho chuyến đi. Còn mình sẽ đồng hành cùng bạn qua từng điểm đến. Nếu chưa biết bắt đầu từ đâu, hãy đến gần An Miên và chọn tương tác nhé!',
 3:'Bạn có thể dùng các phím mũi tên hoặc các phím di chuyển để khám phá không gian. Trên màn hình cảm ứng, hãy chạm vào vị trí hoặc đối tượng muốn đến gần. Khi một gợi ý tương tác xuất hiện, hãy nhấn phím E hoặc chạm vào nút gợi ý để thực hiện. Cứ thong thả quan sát. Mỗi điểm dừng đều có một điều đang chờ bạn tìm thấy.',
 4:'Bạn đã đến trước cỗ máy thời gian. Hãy tương tác với bảng điều khiển để mở danh sách điểm đến. Chọn một địa điểm trên mặt đất, rồi chuẩn bị bước vào không gian khám phá. Bạn có thể bắt đầu ở nơi khiến mình tò mò nhất. Không cần khám phá mọi thứ trong một lần — hãy dành thời gian cho từng câu chuyện.',
 5:'Bạn muốn bắt đầu từ đâu? Bìa rừng mở đầu hành trình tìm dấu cửa hầm bí mật. Xóm nghề đưa bạn đến gần những bàn tay lao động và sự sáng tạo trong đời sống. Đồng ruộng và sân sinh hoạt cộng đồng kể những câu chuyện về cuộc sống trên mặt đất. Còn Đền tưởng niệm Bến Dược là điểm dừng ở hiện tại, nơi bạn có thể lắng lại và bày tỏ lòng tri ân. Hãy chọn điểm đến của mình nhé!',
 6:'Trước khi đến bìa rừng, mình có một lời nhắc nhỏ. Lối xuống địa đạo được giấu dưới một nắp hầm ngụy trang. Bạn sẽ cần quan sát và tự tìm ra nó trong không gian. Các tầng hầm nối tiếp nhau. Muốn đi sâu hơn, hãy tìm lối chuyển xuống tầng liền kề. Khi đến nơi, hãy chú ý lời hướng dẫn của mình và những dấu hiệu quanh bạn.',
 7:'Điểm đến tiếp theo là Đền tưởng niệm liệt sĩ Bến Dược, trong không gian hiện tại. Tại đây, bạn có thể dâng một bình hoa sen, một mâm quả, hoặc thắp nén hương tưởng nhớ những người đã hy sinh vì Tổ quốc. Bạn cũng có thể viết vài dòng trong sổ tưởng niệm, lưu lại cảm nghĩ và những điều mình muốn làm cho cộng đồng. Hãy dành cho nơi này một khoảng lặng, theo cách của riêng bạn.',
 8:'Chào mừng bạn trở lại Trạm thời gian! Mỗi nơi vừa đi qua đều mang theo một câu chuyện. Bạn có thể dành chút thời gian nhìn lại, hoặc tiếp tục đến một không gian mới. Hãy mở mục Hành trình để chọn điểm đến tiếp theo. Mình vẫn ở đây, sẵn sàng đồng hành cùng bạn.',
}
