import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { avatarInitials, avatarPreviewSource, safeProfileImage, metricValue, stampsForLocation, premiumSources, validateProfileEdit } from '../src/features/profile/profileState.ts'
import { validateProfileDetails } from '../src/features/profile/profileDetails.ts'

test('a failed metric is unavailable, not a fake zero', () => {
  assert.equal(metricValue(null, 'completedQuests'), null)
  assert.equal(metricValue({ completedQuests: 0 }, 'completedQuests'), 0)
  assert.equal(metricValue({ completedQuests: 9 }, 'completedQuests'), 9)
})
test('passport keeps all stamps and their own timestamp beyond one catalog page', () => {
  const stamps = Array.from({ length: 61 }, (_, index) => ({ locationId: String(index), completedAt: `stamp-${index}` }))
  assert.equal(stampsForLocation(stamps, '').length, 61)
  assert.deepEqual(stampsForLocation(stamps, '60'), [{ locationId: '60', completedAt: 'stamp-60' }])
})
test('premium source is explicit and a teacher role cannot invent a personal purchase', () => {
  assert.deepEqual(premiumSources('FREE', true), ['organization'])
  assert.deepEqual(premiumSources('PREMIUM', true), ['personal', 'organization'])
  assert.deepEqual(premiumSources('FREE', false), [])
})
test('avatar accepts safe remote/local images and rejects executable or external protocol-relative input', () => {
  for (const value of ['javascript:alert(1)', 'data:image/png;base64,xx', '//bad.test/a.png', '/\\bad.test/a.png']) assert.equal(safeProfileImage(value), null)
  assert.equal(safeProfileImage('/media/avatar.png'), '/media/avatar.png')
  assert.equal(safeProfileImage('https://example.test/avatar.png'), 'https://example.test/avatar.png')
  assert.equal(avatarInitials('Nguyễn Minh Anh'), 'NA')
})
test('personal edits trim inputs, enforce limits and preserve explicit clearing', () => {
  assert.deepEqual(validateProfileEdit('  Minh Anh  ', '  ', ''), { displayName: 'Minh Anh', city: '', avatarUrl: '' })
  assert.throws(() => validateProfileEdit('A', '', ''), /2–80/)
  assert.throws(() => validateProfileEdit('Minh', 'x'.repeat(121), ''), /120/)
  assert.throws(() => validateProfileEdit('Minh', '', 'javascript:alert(1)'), /ảnh/)
})
test('edit preview prefers the chosen file, then the saved avatar, and falls back to initials when an image fails', () => {
  const saved = 'https://media.timelens.asia/avatars/u/a.jpg'
  assert.equal(avatarPreviewSource('blob:local', saved, null), 'blob:local')
  assert.equal(avatarPreviewSource(null, saved, null), saved)
  assert.equal(avatarPreviewSource(null, saved, saved), null)
  assert.equal(avatarPreviewSource(null, '', null), null)
  assert.equal(avatarPreviewSource(null, 'javascript:alert(1)', null), null)
})
test('personal details round-trip as trimmed strings and empty values clear them', () => {
  assert.deepEqual(validateProfileDetails({ fullName: '  Nguyễn An ', dateOfBirth: '2000-02-29', gender: 'FEMALE', phone: ' 0901234567 ' }),
    { fullName: 'Nguyễn An', dateOfBirth: '2000-02-29', gender: 'FEMALE', phone: '0901234567' })
  assert.deepEqual(validateProfileDetails({ fullName: '', dateOfBirth: '', gender: '', phone: '' }), { fullName: '', dateOfBirth: '', gender: '', phone: '' })
  assert.throws(() => validateProfileDetails({ dateOfBirth: '2001-02-29' }), /Ngày sinh/)
})
test('avatar images remount when the URL changes so an earlier load error cannot hide the new avatar', () => {
  assert.match(readFileSync('src/components/layout/SideNavAccount.tsx', 'utf8'), /key=\{avatar\}\s+src=\{avatar\}/)
  const form = readFileSync('src/features/profile/ProfileEditForm.tsx', 'utf8')
  assert.match(form, /uploadAvatar\(avatarFile\)[\s\S]*updateMe\(payload\)/)
  assert.match(form, /onError=\{\(\) => setFailedPreview\(previewSrc\)\}/)
})
