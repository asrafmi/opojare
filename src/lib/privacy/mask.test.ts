import { describe, expect, it } from 'vitest'
import { parseChatText } from '@/lib/parser/parse-chat'
import { isSensitiveText } from './sensitive'
import { isPhoneLikeName, maskChat, maskSensitiveText } from './mask'

describe('maskSensitiveText', () => {
  it.each([
    ['hubungi 0812-3456-7890 ya', 'hubungi [nomor] ya'],
    ['wa +62 812 3456 7890 aja', 'wa [nomor] aja'],
    ['rek 1234567890123 BCA', 'rek [nomor] BCA'],
    ['email budi.s@kantor.co.id dong', 'email [email] dong'],
    ['@6281234567890 tolong cek', '@[nomor] tolong cek'],
  ])('menyamarkan %s', (input, expected) => {
    expect(maskSensitiveText(input)).toBe(expected)
  })

  it('tidak mengubah teks biasa dan angka pendek', () => {
    expect(maskSensitiveText('ketemu jam 5 di lantai 3')).toBe('ketemu jam 5 di lantai 3')
  })
})

describe('maskChat', () => {
  it('mengganti pengirim berupa nomor dengan Nomor Misterius yang konsisten', () => {
    const chat = parseChatText(
      '01/01/25, 10.00 - +62 812-1111-2222: halo\n01/01/25, 10.01 - Budi: hai\n01/01/25, 10.02 - +62 812-1111-2222: telp 0813 9999 8888',
    )
    const masked = maskChat(chat)
    expect(isPhoneLikeName('+62 812-1111-2222')).toBe(true)
    expect(masked.messages[0].sender).toBe('Nomor Misterius 1')
    expect(masked.messages[2].sender).toBe('Nomor Misterius 1')
    expect(masked.messages[2].text).toBe('telp [nomor]')
  })
})

describe('isSensitiveText', () => {
  it('menandai uang, utang, kesehatan, dan angka', () => {
    expect(isSensitiveText('besok aku transfer ya')).toBe(true)
    expect(isSensitiveText('ibu lagi sakit')).toBe(true)
    expect(isSensitiveText('kopi dulu yuk')).toBe(false)
    expect(isSensitiveText('jam 5 ya')).toBe(true)
  })
})
