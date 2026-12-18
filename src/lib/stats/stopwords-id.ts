const WORDS = `
yang dan di ke dari ini itu untuk dengan pada adalah juga tidak nggak ngga gak ga gk enggak engga tak ndak
aja saja deh dong sih lah kok ya yaa yaaa iya iyaa yah nih tuh udah sudah udh sdh belum blm lagi lg masih
bisa mau ada apa siapa kapan dimana mana gimana bagaimana kenapa knp karena krn kalo kalau klo tapi tp tetapi atau
jadi jd buat bikin banget bgt sama sm dgn utk dr dlm tdk jg yg nya terus trs abis habis emang memang
aku saya gue gua gw lu lo loe kamu kau dia kita kami kalian mereka kamu
semua setiap para oleh akan harus perlu lebih sangat sekali banyak sedikit cuma hanya pas kayak kaya seperti
gitu gini begitu begini dulu nanti tadi besok kemarin hari orang lagi lah pun dah udah sih
ok oke okey okay sip yuk ayo coba sih eh oh ah hmm hm lho loh wah wow nah dong kan kah ye
wis durung ora iki kui karo lan ning neng opo piye kowe nggih njih sampun mboten ga ra rak
teu aya mah atuh euy teh kang
media omitted sticker gif image video audio document attached deleted message
ke di se dan atau jika bila saat ketika sambil sedang telah sudah akan bukan bukannya tanpa antara
dalam atas bawah sini situ sana mungkin kayaknya kali sih deh nih tuh
`

export const STOPWORDS_ID: ReadonlySet<string> = new Set(WORDS.split(/\s+/).filter(Boolean))

const LAUGH = /^(w[kx]){2,}[kx]?$|^(ha){2,}h?$|^(he){2,}h?$|^(hi){2,}h?$|^w[kx]+$|^x[ix]+$|^a?wk+$|^kwk+$|^lol$|^lmao$/

export function isFillerToken(token: string): boolean {
  return STOPWORDS_ID.has(token) || LAUGH.test(token)
}
