import { nextRouteStep } from './worldContinuity'
import { zones, type Zone } from './worldModel'

export const observationFact: Readonly<Record<string, string>> = {
  Q1_TRAIL: 'Q1_TRAIL_OBSERVED',
  Q1_LEAVES: 'Q1_LEAVES_OBSERVED',
  AIR_SURFACE_OPENING: 'AIR_OPENING_INSPECTED',
  AIR_PASSAGE: 'AIR_PASSAGE_INSPECTED',
  AIR_INTERIOR: 'AIR_INTERIOR_INSPECTED',
  STRUCT_LAYER_1: 'STRUCT_LAYER_1',
  STRUCT_LINK_12: 'STRUCT_LINK_12',
  STRUCT_LAYER_2: 'STRUCT_LAYER_2',
  STRUCT_LINK_23: 'STRUCT_LINK_23',
  STRUCT_LAYER_3: 'STRUCT_LAYER_3',
}

const rooms: Partial<Record<Zone, string>> = {
  S1: 'Mặt đất · Bìa rừng',
  'L1-A': 'Tầng 1 · Lối vào',
  'L1-B': 'Tầng 1 · Trạm thông hơi',
  'L1-C': 'Tầng 1 · Bếp Hoàng Cầm',
  'L1-D': 'Tầng 1 · Trạm cấu trúc',
  'L2-A': 'Tầng 2 · Nút giao',
  'L2-D': 'Tầng 2 · Kho vũ khí và trang bị',
  'L3-A': 'Tầng 3 · Tuyến sâu',
}

export function roomName(zone: Zone) {
  return rooms[zone] ?? (zone.startsWith('L') ? 'Tầng ' + zone[1] + ' · ' : '') + zones[zone].title
}

type Cue = { text: string; target?: string; label?: string; action?: string }

function travel(from: Zone, to: Zone, text: string): Cue {
  const route = nextRouteStep(from, to)
  return { text, target: route?.target, label: route ? roomName(route.to) : undefined }
}

export function journeyCue(zone: Zone, facts: readonly string[], clues: readonly string[]): Cue | null {
  const seen = (target: string) => facts.includes(observationFact[target]) || clues.includes(target)
  const observe = (target: string, text: string): Cue => ({
    target, text, label: target === 'STRUCT_LINK_12' ? 'Quan sát điểm nối hai tầng' : 'Quan sát',
  })
  if (zone === 'S1' && !facts.includes('ENTRANCE_CONFIRMED')) {
    if (!seen('Q1_TRAIL') && !seen('Q1_LEAVES')) return observe('Q1_TRAIL', 'Lối mòn mất dấu ở kia. Lại gần xem thử.')
    return { target: 'Q1_HATCH', label: 'Xuống lối vào', text: 'Nhìn kỹ nền đất. Lối xuống ở ngay đây.' }
  }
  if (zone === 'L1-A' && !facts.includes('AIR_MEANING_CONFIRMED')) return travel(zone, 'L1-B', 'Đi tới Trạm thông hơi.')
  if (zone === 'L1-B' && !facts.includes('AIR_MEANING_CONFIRMED')) {
    const target = ['AIR_SURFACE_OPENING', 'AIR_PASSAGE', 'AIR_INTERIOR'].find(id => !seen(id))
    if (target === 'AIR_SURFACE_OPENING') return {
      target,
      label: 'Ống tre thông hơi',
      text: 'Nhìn lên đầu ống tre trên trần hầm.',
    }
    if (target) return observe(target, 'Quan sát dấu thông khí đang được đánh dấu.')
    return { text: 'Mở mô hình ở góc dưới bên trái rồi nối ba điểm.' }
  }
  if (facts.includes('STRUCT_MEANING_CONFIRMED')) return null
  if (zone === 'L1-D') {
    if (!seen('STRUCT_LAYER_1')) return observe('STRUCT_LAYER_1', 'Quan sát ụ chiến đấu ở tầng 1.')
    if (!seen('STRUCT_LINK_12')) return observe('STRUCT_LINK_12', 'Quan sát điểm nối hai tầng.')
    return travel(zone, 'L1-B', 'Muốn xuống tầng 2, quay về Trạm thông hơi rồi đi qua bếp.')
  }
  if (zone === 'L1-B' && facts.includes('AIR_MEANING_CONFIRMED')) {
    return seen('STRUCT_LAYER_1') && seen('STRUCT_LINK_12')
      ? travel(zone, 'L1-C', 'Đi qua bếp để xuống tầng 2.')
      : travel(zone, 'L1-D', 'Tới tầng 1 để quan sát ụ chiến đấu.')
  }
  if (zone === 'L1-C') return travel(zone, 'L2-A', 'Cửa xuống tầng 2 nằm cạnh bếp.')
  if (zone === 'L2-A') {
    if (!seen('STRUCT_LAYER_2')) return { target: 'STRUCT_LAYER_2', label: 'Quan sát hầm cất giấu lương thực tầng 2', text: 'Xem gạo, muối được cất giấu ở tầng giữa.' }
    if (!seen('STRUCT_LINK_23')) return observe('STRUCT_LINK_23', 'Quan sát điểm nối xuống lớp dưới.')
    if (!seen('STRUCT_LAYER_1') || !seen('STRUCT_LINK_12')) return travel(zone, 'L1-D', 'Quay lại quan sát ụ chiến đấu ở tầng 1.')
    return travel(zone, 'L3-A', 'Đi xuống tầng 3 để quan sát đoạn ngăn nước.')
  }
  if (zone === 'L3-A') {
    if (!seen('STRUCT_LAYER_3')) return observe('STRUCT_LAYER_3', 'Quan sát đoạn ngăn nước ở tầng 3.')
    if (['STRUCT_LAYER_1', 'STRUCT_LINK_12', 'STRUCT_LAYER_2', 'STRUCT_LINK_23'].every(seen)) {
      return { target: 'STRUCT_LAYER_3', label: 'Nối ba tầng', text: 'Nối tầng chiến đấu với tầng cất giữ, rồi nối tầng cất giữ với tầng an toàn.', action: 'Nối ba tầng' }
    }
    return travel(zone, 'L2-A', 'Quay lại bổ sung các điểm quan sát.')
  }
  return null
}
