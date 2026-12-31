# Тоглоомын тавиур

HTML, CSS, JS-ээр хийсэн энгийн сайт. Build хийх алхамгүй, GitHub Pages дээр шууд ажиллана.

| Файл | Үүрэг |
|---|---|
| `games.json` | Тавиур дээрх номнуудын жагсаалт |
| `books/` | Ном, сүүдэр, тавиурын 3D зураг |
| `config.js` | Supabase-ийн хаяг ба publishable key |
| `supabase/schema.sql` | Зөвшөөрсөн тоглогчид ба save-ийн table |

## Компьютер дээрээ үзэх
`python3 -m http.server` ажиллуулаад http://localhost:8000 нээнэ.

## Google нэвтрэлт холбох
1. [Supabase](https://supabase.com/dashboard) дээр шинэ project нээнэ.
2. SQL Editor дотор `supabase/schema.sql`-ийг нэг удаа ажиллуулна.
3. Google Auth Platform > Clients дотор **Web application** төрлийн client нээнэ.
   - Authorized JavaScript origins: `https://f4stella-tech.github.io`
   - Authorized redirect URIs: Supabase-ийн Google provider хуудсанд бичсэн callback URL
4. Supabase > Authentication > Providers > Google дотор Client ID, Client Secret-ээ хийнэ.
5. Supabase > Authentication > URL Configuration дотор Site URL болон Redirect URL-д `https://f4stella-tech.github.io/` гэж бичнэ.
6. Project URL болон **publishable** key-гээ `config.js`-д хийнэ. Secret key, Client Secret-ийг repository-д хэзээ ч бүү хий.

`allowed_players` table хоосон үед Google account-тай хэн ч нэвтэрнэ. Email нэмбэл зөвхөн тэр хүмүүс нэвтэрнэ.

## Тоглоом нэмэх
Web build-ийг `games/<id>/` хавтсанд хийгээд `games.json`-ийн мөрөнд `"play": "games/<id>/"` гэж нэмнэ. Шинэ номын зураг `books/<cover>.webp`, `books/<cover>-shadow.webp` хоёр файл байна. 

Нээгдээгүй номын мөрөнд `"secret": true` гэж бичнэ. Тэр ном аль тоглоом болохоо хэлэхгүй, харанхуй цонхонд `lines`-ийн мөрүүдээ нэг нэгээр нь гаргана. `"lit": true` бол `books/<cover>-lit.webp` гэрэл номон дээр амьсгална, `"spill": true` бол `books/<cover>-spill.webp` гэрэл тавиур дээр тусна. Тоглоом бэлэн болоход `secret`, `hint` хоёрыг аваад нэр, зураг, `play`-г нь тавина.
