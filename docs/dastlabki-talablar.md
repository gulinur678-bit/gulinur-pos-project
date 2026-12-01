# Do‘konlar uchun POS + CRM — dastlabki talablar

Bu hujjat suhbat asosida tuzilgan dastlabki talablar. Hali yakuniy texnik topshiriq emas.

## Tuzilma

- Tizim turli tadbirkorlarga o‘rnatilishi mumkin; har bir tadbirkorning ma’lumotlari boshqalardan ajratiladi.
- Bitta tadbirkorda bir nechta do‘kon bo‘lishi mumkin. Birinchi mijozda 3 ta do‘kon bor.
- Har bir do‘konda 2 ta kassir o‘zining alohida kompyuterida bir vaqtda ishlashi mumkin.
- Egasi telefonidan barcha do‘konlarning savdosi, qoldig‘i va qarzlarini ko‘radi.
- Do‘konlar O‘zbekistonda joylashgan.

## Mahsulot va qoldiq

- Aralash assortiment: oziq-ovqat, sabzavot, o‘yinchoq, pishiriq, ichimlik va boshqalar.
- Mahsulotlar dona yoki kilogramm bo‘yicha sotiladi.
- Kassir tarozidagi og‘irlikni qo‘lda kiritadi; tizim kilogramm narxidan summani hisoblaydi. Taroziga to‘g‘ridan-to‘g‘ri ulanish hozircha kerak emas.
- Mahsulotni nomi bo‘yicha qidirib sotish mumkin. Shtrix-kod skaneri hozircha talab qilinmaydi.
- Narxlar odatda o‘zgarmaydi; mahsulot narxini tizimda saqlash kerak.
- Har do‘konda kassirlardan biri yangi tovarni qabul qilib, qoldiqqa qo‘shadi.
- Ishga tushirishda kassirlar har do‘kondagi mavjud mahsulotlar va boshlang‘ich qoldiqni bir marta kiritadi. Keyin savdo qoldiqni kamaytiradi, yangi tovar kelishi esa oshiradi; har kuni hammasini qayta kiritish shart emas.
- Bir do‘kondan boshqasiga tovar ko‘chirilishi mumkin. Qabul qiluvchi do‘kon kassiri tovar yetib kelganini tasdiqlaydi.

## Savdo va mijozlar

- Savdoda naqd, karta va qarz to‘lovlari bor. Bitta savdoda ularni aralashtirish mumkin: masalan, bir qismini hozir to‘lab, qolganini qarzga yozish.
- Oddiy savdoda mijozni ro‘yxatga olish shart emas. Qarzga savdo qilinsa, mijozning ismi va telefon raqami kiritiladi; qarzi va keyingi to‘lovlari tarixda saqlanadi.
- Qarz har bir do‘konda alohida yuritiladi; boshqa do‘kondagi qarzni to‘lash hozircha kerak emas.
- Qarz qisman yoki to‘liq to‘lanishi mumkin.
- Oldingi qarz bugun to‘lansa, to‘langan summa bugungi kelib tushgan pulga qo‘shiladi va mijozning qolgan qarzidan ayriladi; to‘liq to‘lansa qarz yopiladi. Kunlik hisobotda eski qarzdan tushum alohida ko‘rinadi.
- Tizim ishga tushganda eski daftardagi qarzlar ko‘chirilmaydi; faqat yangi qarzlar shu tizimda yuritiladi.
- Tovar qaytarish kam uchraydi, ammo kassir uni rasmiylashtira olishi kerak. Qaytarilgan savdo, sabab, kassir, vaqt, pul/qarz va qoldiqdagi o‘zgarishlar tarixda saqlanadi.
- Chek chiqarish imkoniyati bo‘lsin, lekin printer bo‘lmasa ham savdo ishlasin.
- Kassir ish kuni oxirida naqd va karta to‘lovlarini ko‘rib, kunlik hisobotni yopadi.
- Kunlik hisobot har bir kassir uchun alohida; egasi do‘kon bo‘yicha umumiy natijani ko‘radi.
- Telegram bot egasiga har kunlik xabar yuboradi: har do‘kon va uchalasi bo‘yicha jami sotilgan tovar qiymati hamda haqiqatda kelib tushgan pul **alohida** ko‘rsatiladi. Qarzli savdoda bu summalar farq qiladi. Boshqa tadbirkorlar qo‘shilganda xabar ularning o‘z do‘konlari bilan cheklanadi. Dastlabki yuborish vaqti 22:00 (O‘zbekiston vaqti); egasi uni keyin o‘zgartira oladi.
- Kassir interfeysi sodda, tushunarli va zamonaviy bo‘lsin: savdo, mahsulot qidirish, to‘lov va qarz yozish odatiy ish jarayonida tez topilishi kerak. Keraksiz murakkab sozlamalar kassir ekranini band qilmasin.
- Interfeysning asosiy tili o‘zbek lotin yozuvi bo‘ladi.

## Internet uzilganda ishlash

- Dastlab internet bo‘lmasa ham ikkala kassir ishlashi istalgan edi. Buni ta’minlaydigan mahalliy qism hozircha rejalashtirilmaydi; do‘kon egasi bilan gaplashgach qaror qilinadi.
- Mahalliy qism bo‘lmasa, faqat internetdagi serverga ulangan kassalar internet uzilganda ishlamaydi. Buni birinchi versiya uchun qabul qilish-qilmaslik hali tasdiqlanmagan.
- Agar keyin oflayn ishlash qo‘shilsa, internet tiklangach do‘kon ma’lumotlari markaziy serverga yuborilib, egasining telefondagi ma’lumotlari yangilanadi.
- Agar keyin oflayn ishlash qo‘shilsa, Telegramdagi hisobot sinxronlanmagan do‘kon ma’lumotlarini alohida belgilashi kerak.
- Do‘konlararo ko‘chirishda boshqa do‘kondagi qoldiq aloqa tiklanmaguncha yangilanmasligi mumkin; qabul qiluvchi do‘kon tovarni alohida tasdiqlaydi.

## Hali aniqlanishi kerak

- Internet uzilganda do‘kon ichidagi router/mahalliy tarmoq ishlashda davom etadimi? Joyida tekshirish kerak. Bu ikki kompyuterning oflayn bir vaqtda ishlashi uchun muhim.
- Chek printerining borligi, turi va ulanish usuli noma’lum; do‘kon egasi bilan aniqlashtiriladi.
- Telegram kunlik xabarida qaytarishlarning ko‘rsatilishi hali kelishilmagan. Oldingi qarzdan bugun tushgan pul bugungi tushumga kiradi va alohida qatorda ko‘rsatiladi.
- To‘lov terminallari, fiskal chek va mahalliy qonunchilik talablari hali o‘rganilmagan.
- Hozircha do‘konlarda onlayn kassa yoki virtual kassa yo‘q deb taxmin qilinadi; bu joyida tasdiqlanishi kerak. Tizimning oddiy cheki fiskal chek o‘rnini bosadi deb hisoblanmaydi.
