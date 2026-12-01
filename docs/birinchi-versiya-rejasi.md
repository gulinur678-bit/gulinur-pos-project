# POS + CRM: birinchi versiya rejasi

Ushbu reja `docs/dastlabki-talablar.md` asosida tuzilgan. Texnik yechimlar hali tasdiqlanmagan; ayniqsa do‘kon tarmog‘i va O‘zbekiston fiskal talablari tekshirilishi kerak.

## 1. Birinchi versiyaga kiradi

1. **Tadbirkor va do‘konlar:** tadbirkorning alohida hisobi; bir yoki ko‘p do‘kon; boshqa tadbirkorlarning ma’lumotlaridan qat’iy ajratish.
2. **Xodimlar:** egasi va kassirlar. Ikkala kassir savdo qiladi; ulardan biriga tovar qabul qilish huquqi beriladi.
3. **Mahsulotlar:** nom, o‘lchov birligi (dona/kg), narx, har do‘kon uchun boshlang‘ich va joriy qoldiq. Nomi bilan qidirish, kilogrammni qo‘lda kiritish va summani avtomatik hisoblash.
4. **Kassa:** naqd, karta va qarzga to‘lovlarni bir savdoda birlashtirish; savdo tarixi; ixtiyoriy chek chiqarish; kam uchraydigan qaytarishni tarixda saqlash. Kassir ekrani sodda, tushunarli va zamonaviy, asosiy tili o‘zbek lotin yozuvi bo‘ladi.
5. **Qarz daftari:** qarzli savdoda mijozning ismi va telefonini qayd etish, har bir do‘konning qarzini alohida yuritish, qarzni qisman yoki to‘liq yopish. Eski qarzlar import qilinmaydi. Oldingi qarzdan bugun to‘langan pul bugungi tushumga qo‘shiladi va alohida qatorda ko‘rsatiladi.
6. **Tovar harakati:** yangi kelgan tovarni qabul qilish, do‘konlararo jo‘natish va qabul qiluvchi kassirning tasdig‘i.
7. **Hisobotlar:** kassirning kun yakuni; egasi uchun do‘konlar kesimida va jami savdo, qoldiq va qarzlar.
8. **Telegram xabari:** har kuni 22:00 (Asia/Tashkent) da egasiga har do‘kon va jami bo‘yicha sotilgan tovar qiymati hamda kelib tushgan pulni alohida ko‘rsatadigan xabar; yuborish vaqtini o‘zgartirish imkoniyati.

## Kassir interfeysi bo‘yicha qaror

[Uchta sinov ko‘rinishi](https://github.com/gulinur678-bit/gulinur-pos-project/blob/prototype/kassa-layouts/prototype/kassa-prototype.html) ichidan **A — yon panel** tanlandi. Unda chapda asosiy bo‘limlar, o‘rtada mahsulot qidirish va tanlash, o‘ngda savatcha va to‘lovga o‘tish joylashadi. Prototip namuna ma’lumotlar bilan ishlaydi; haqiqiy savdo yoki qarz saqlamaydi. Ishlab chiqarish interfeysi prototipni ko‘chirib qo‘yish emas, shu joylashuvni asos qilib qayta qurilishi kerak.

## 2. Ishlash sxemasi (hozirgi taklif)

- Hozircha asosiy tizim internetdagi markaziy serverda turadi. Ikkita kassir bir vaqtda shu serverga ulanadi; egasining telefoni va Telegram hisobotlari ham shu ma’lumotlardan foydalanadi.
- Turli tadbirkorlarning ma’lumotlari bir-biridan ajratiladi. Do‘konlararo transfer qabul qiluvchi kassir tasdiqlagach yakunlanadi.
- **Muhim cheklov:** faqat markaziy server bilan internet uzilganda kassa ishlamaydi. Oflayn ishlash talabi saqlanadi, lekin mahalliy qism haqidagi qaror do‘kon egasi bilan suhbatdan keyinga qoldirilgan. Shuning uchun bu sxema ishlab chiqarishga tayyor yechim deb tasdiqlanmagan.

## 3. Qurish tartibi

1. Do‘kon sharoitini tekshirish: kassir kompyuterlari, router, printer, elektr ta’minoti va ishlash tartibi.
2. O‘zbekistonda onlayn kassa, fiskal chek va to‘lov bo‘yicha amaldagi talablarni ishonchli manbalar asosida aniqlash. Mahsulotni amaliy savdoga chiqarishdan oldin hal qilish.
3. Tadbirkor/do‘kon/xodim va mahsulot/qoldiqni boshqarish.
4. Kassa, aralash to‘lov, mijoz qarzi va kun yakuni.
5. Ikkita kassirning bir vaqtda savdo qilishini sinash.
6. Egasi paneli va do‘konlararo transfer.
7. Telegram kunlik xabari, printer va qaytarish.
8. Birinchi uch do‘konda sinov; keyin boshqa tadbirkorga alohida hisob ochib, ajratilganligini tekshirish.

## 4. Qaror talab qiladigan masalalar

- Egasi bilan kelishish: birinchi versiyada internet o‘chganda kassaning to‘xtashi maqbulmi? Agar yo‘q bo‘lsa, mahalliy qism va sinxronlash loyihalanishi kerak.
- Oflayn ishlash talab qilinsa, mahalliy qism qaysi qurilmada ishlashi va router internet o‘chganda ishlashini joyida tekshirish kerak.
- Qarzli mijozni adashtirmaslik uchun telefon raqami majburiymi?
- Telegramdagi “savdo” sof tushumni, qarzga berilgan tovar qiymatini yoki ikkalasini alohida ko‘rsatadimi? Qaytarishlar qanday hisoblanadi?
- Fiskal chek va amaldagi kassa talablariga mos ishlashning qonuniy usuli qaysi?
