# Gulinur POS + CRM

Do‘konlar uchun POS + CRM loyihasining **lokal sinov bosqichi**. Talablar: [`docs/dastlabki-talablar.md`](docs/dastlabki-talablar.md); reja: [`docs/birinchi-versiya-rejasi.md`](docs/birinchi-versiya-rejasi.md).

## Ishga tushirish

Hozircha Node.js 25 bilan sinovdan o‘tgan. Qo‘shimcha paket o‘rnatish shart emas.

```sh
npm run dev
```

Brauzerda `http://127.0.0.1:4173` manzilini oching. Testlar: `npm test`.

Sinov ma’lumotlari `.data/pos.sqlite` faylida saqlanadi (Git’ga qo‘shilmaydi). Birinchi ishga tushganda **1-do‘kon bo‘sh** bo‘ladi; “Tovarlar” bo‘limidan mahsulot va boshlang‘ich qoldiq kiriting. Namuna mahsulotlar avtomatik kiritilmaydi.

## Hozir ishlaydigan qism

- Tanlangan **A varianti** asosidagi o‘zbek lotin kassir interfeysi
- Mahsulot qo‘shish, qoldiq qabul qilish; dona/kg va qo‘lda og‘irlik kiritish
- Savdo, aralash naqd/karta/qarz to‘lovi, mijoz ismi va telefoni
- Qarzning qisman/to‘liq to‘lovi, bugungi sotilgan tovar va tushum hisoboti
- Savdoni va qoldiqni atomar saqlash (ikki kassirning bir vaqtdagi so‘rovlarida qoldiq manfiy bo‘lmaydi)

## Muhim: haqiqiy do‘konda ishlatmang

Bu versiyada **login va xodim huquqlari, tadbirkorlar/do‘konlar uchun UI, fiskal chek, qaytarish, transfer, Telegram, serverga xavfsiz joylash va oflayn ishlash yo‘q**. Server faqat kompyuterning o‘zida (`127.0.0.1`) ochiladi. Fiskal va xavfsizlik talablari tekshirilmaguncha haqiqiy savdoni bu dasturda yuritmang.

[Kassa maketi](https://github.com/gulinur678-bit/gulinur-pos-project/blob/prototype/kassa-layouts/prototype/kassa-prototype.html) alohida throwaway branch’da saqlangan; haqiqiy ma’lumotlar `src/` dagi dasturda saqlanadi.
