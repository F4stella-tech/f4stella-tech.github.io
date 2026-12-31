# Тоглоомын тавиур

HTML, CSS, JS-ээр хийсэн энгийн сайт. Build хийх алхамгүй, GitHub Pages дээр шууд ажиллана.

| Файл | Үүрэг |
|---|---|
| `games.json` | Тавиур дээрх номнуудын жагсаалт |
| `books/` | Ном, сүүдэр, тавиурын 3D зураг |
| `config.js` | Supabase-ийн хаяг, publishable key, Google Client ID |
| `supabase/schema.sql` | Зөвшөөрсөн тоглогчид ба save-ийн table |
| `supabase/reviews.sql` | Review-ийн table, эрх |
| `reviews.js` | Review-үүд, бичих цонх, scroll хөдөлгөөн |

## Компьютер дээрээ үзэх
`python3 -m http.server` ажиллуулаад http://localhost:8000 нээнэ.

## Google нэвтрэлт холбох
1. [Supabase](https://supabase.com/dashboard) дээр шинэ project нээж, SQL Editor дотор `supabase/schema.sql`-ийг нэг удаа ажиллуулна.
2. [Google Auth Platform > Clients](https://console.cloud.google.com/auth/clients/create) дотор **Web application** төрлийн client нээж, Authorized JavaScript origins-д `https://f4stella-tech.github.io` гэж нэмнэ. Redirect URI, Client Secret хэрэггүй.
3. Supabase > Authentication > Providers > Google-ийг асааж, **Client IDs** талбарт Client ID-аа хийнэ.
4. `config.js`-д Project URL, **publishable** key, Google Client ID гурвыг хийнэ. Supabase-ийн secret key-г repository-д хэзээ ч бүү хий.

`allowed_players` table хоосон үед Google account-тай хэн ч нэвтэрнэ. Email нэмбэл зөвхөн тэр хүмүүс нэвтэрнэ.

## Review
`supabase/reviews.sql`-ийг `schema.sql`-ийн дараа нэг удаа ажиллуулж, `site_owner` table-д эзний email-ийг SQL Editor дотор нэмнэ (энэ repository-д email бүү бич).

- Нэвтэрсэн хүн `play`-тэй тоглоом бүрт нэг л review бичнэ. Үүнийг database өөрөө хамгаална.
- Эзэн нь `play`-гүй тоглоомд ч туршиж бичиж, review устгаж чадна.
- `sample_reviews` дотор байгаа жишээ зөвхөн эзэнд харагдана.

## Тоглоом нэмэх
Web build-ийг `games/<id>/` хавтсанд хийгээд `games.json`-ийн мөрөнд `"play": "games/<id>/"` гэж нэмнэ. Шинэ номын зураг `books/<cover>.webp`, `books/<cover>-shadow.webp` хоёр файл байна. 

`games/suulchiin-shunu/` бол Godot-оос гаргасан бэлэн build. Эх код нь энэ repository-д байхгүй. Зураг, дуу, engine бүрийн нэр агуулгынхаа hash тул нэг татсан файлаа browser дахин татахгүй. Утсаар орсон хүнд зөвхөн тайлбар харагдана.

Нээгдээгүй номын мөрөнд `"secret": true` гэж бичнэ. Тэр ном аль тоглоом болохоо хэлэхгүй, харанхуй цонхонд `lines`-ийн мөрүүдээ нэг нэгээр нь гаргана. `"lit": true` бол `books/<cover>-lit.webp` гэрэл номон дээр амьсгална, `"spill": true` бол `books/<cover>-spill.webp` гэрэл тавиур дээр тусна. Тоглоом бэлэн болоход `secret`, `hint` хоёрыг аваад нэр, зураг, `play`-г нь тавина.
