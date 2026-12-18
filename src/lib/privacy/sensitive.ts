const SENSITIVE_WORDS = [
  'uang',
  'duit',
  'utang',
  'hutang',
  'ngutang',
  'pinjol',
  'pinjam',
  'cicilan',
  'cicil',
  'kredit',
  'gaji',
  'transfer',
  'tf',
  'rp',
  'ribu',
  'juta',
  'rekening',
  'bank',
  'bayar',
  'tagihan',
  'lunas',
  'saldo',
  'dana',
  'biaya',
  'harga',
  'warisan',
  'sakit',
  'rumah sakit',
  'rs',
  'dokter',
  'obat',
  'opname',
  'kanker',
  'depresi',
  'cemas',
  'meninggal',
  'wafat',
  'almarhum',
  'operasi',
  'hamil',
  'cerai',
  'covid',
  'diagnosa',
  'terapi',
  'psikolog',
  'bunuh',
  'mati',
  'nyawa',
]

const SENSITIVE_PATTERN = new RegExp(`(?<![\\p{L}])(${SENSITIVE_WORDS.join('|')})(?![\\p{L}])`, 'iu')

export function hasSensitiveWord(text: string): boolean {
  return SENSITIVE_PATTERN.test(text)
}

export function isSensitiveText(text: string): boolean {
  return hasSensitiveWord(text) || /\d/.test(text)
}
