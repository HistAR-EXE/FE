/** User-supplied poem, shared verbatim by the stone and accessible reader. Not the site's original inscription. */
export const memorialInscription={
 title:'VỀ THĂM “ĐẤT THÉP”',
 subtitle:'ĐỊA ĐẠO CỦ CHI',
 workTitle:'Về Củ Chi',
 author:'Đỗ Xuân Thu',
 isExcerpt:true,
 excerpt:'Mình về Bến Dược nghe em\nTìm trong khoảng lặng êm đềm khúc ru\nAnh lính liệt sĩ ngàn thu\nTâm nhang cháy đỏ vi vu hồn người.\nTam giác sắt của một thời\nMưa bom bão đạn vẫn ngời niềm tin\nĐất chở che, đất giữ gìn\nMấy tầng địa đạo muôn nghìn chiến công…',
 sourceLabel:'Đoạn thơ do người dùng cung cấp',
 referenceUrl:'https://vietnamtourism.vn/index.php/tourism/items/282/4',
 context:'Tám dòng thơ trong bản dựng được chép theo nội dung người dùng cung cấp, ghi tác giả Đỗ Xuân Thu và tên bài “Về Củ Chi”. Đây là nội dung bổ sung của trải nghiệm, không phải nguyên văn văn bia “Đời đời ghi nhớ” của Viễn Phương tại đền Bến Dược.',
} as const

export function wrapInscriptionLines(text:string,maxWidth:number,measure:(value:string)=>number):string[]{
 const lines:string[]=[]
 for(const paragraph of text.split('\n')){
  let line=''
  for(const word of paragraph.split(/\s+/).filter(Boolean)){
   const next=line?line+' '+word:word
   if(line&&measure(next)>maxWidth){lines.push(line);line=word}else line=next
  }
  lines.push(line)
 }
 return lines
}
