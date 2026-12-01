# ERPNext do‘kon piloti

## Lokal sinov sayti

- URL: <http://127.0.0.1:8001> (`gulinur-pos.localhost` site’iga maxsus ulangan)
- Bench: `~/frappe-bench`
- Site: `gulinur-pos.localhost`
- Ilovalar: Frappe 15 va ERPNext 15
- Mavjud `erpnext.localhost` / `driving_school` loyihasidan alohida. Default site o‘zgartirilmadi.
- Login: `Administrator`. Lokal administrator paroli faqat ushbu MacBook’da `~/.config/gulinur-pos/admin-password` faylida (GitHub’da emas).
- Bu lokal **sinov muhiti**, haqiqiy savdo yoki fiskal chek uchun tayyor emas. Scheduler hozircha o‘chiq.
- Pilotda mavjud `Agents` kompaniyasi ishlatiladi: mamlakat `Uzbekistan`, valyuta `UZS`, vaqt zonasi `Asia/Tashkent`.
- `Agents` ostidagi `All Warehouses - A` guruhida 3 ta alohida, oddiy ombor yaratildi: `1-do‘kon - A`, `2-do‘kon - A`, `3-do‘kon - A`. Hali boshlang‘ich tovar yoki qoldiq kiritilmagan.

## Qanday ochiladi

MariaDB va Redis ishlayotgan bo‘lishi kerak. Bench’ning `redis_queue` (11000) va `redis_cache` (13000) xizmatlari ham kerak. Ular ishlamayotgan bo‘lsa, bir marta `redis-server config/redis_queue.conf --daemonize yes` va `redis-server config/redis_cache.conf --daemonize yes` bilan yoqing. So‘ng:

```sh
cd ~/frappe-bench
bench --site gulinur-pos.localhost serve --port 8001 --noreload
```

Brauzerda URL’ni oching. Parolni ko‘rish kerak bo‘lsa, Mac Terminal’da `cat ~/.config/gulinur-pos/admin-password` bajaring. Parolni chatga yoki GitHub’ga yubormang. Site sozlangandan so‘ng administrator parolini UI’da almashtirish ma’qul.

## O‘rganish/sinash ketma-ketligi

1. Kompaniya va saytni tekshirish: `Agents`, O‘zbekiston, UZS, Asia/Tashkent — bajarildi.
2. Warehouse: 3 do‘kon ombori — bajarildi. Keyingisi Item, UoM va Item Price: dona/kg mahsulotlari.
3. POS Profile va smena: har do‘konda 2 kassirni bir vaqtda sinash.
4. Customer, Payment Entry va Accounts Receivable: naqd+karta+qarz, keyingi qisman to‘lov.
5. Stock Entry: do‘konlararo jo‘natish va qabul qilish.
6. Kunlik hisobot; undan keyin o‘zbek-lotin UI/Telegram moslashtirishini baholash.

O‘zbekiston fiskal cheki va internet uzilgandagi ish rejimi hal bo‘lmaguncha pilotni real do‘konga qo‘ymang. Batafsil gap-checklist: [tayyor tizimlar taqqoslanishi](tayyor-tizimlar-taqqoslash.md).
