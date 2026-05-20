# AMARLS — متجر الزهور

موقع ثابت (HTML + CSS + JavaScript) لعرض باقات AMARLS مع لوحة تحكم للمالك بدون سيرفر.

## تجربة الموقع على GitHub Pages

1. ارفع المشروع إلى مستودع GitHub (جميع الملفات ما عدا ما في `.gitignore`).
2. من المستودع: **Settings → Pages**
3. **Source:** Deploy from branch → `main` → folder `/ (root)`
4. بعد الدقيقة افتح: `https://USERNAME.github.io/REPO-NAME/`

> الصور والمنتجات تعمل من مجلد `assets/images/products/` — راجع الدليل هناك.

## هيكل المشروع

```
AMARLS/
├── index.html          ← الصفحة الرئيسية
├── script.js           ← المنطق + المنتجات + لوحة المالك
├── style.css
├── features.css
├── admin.css
├── README.md
└── assets/
    └── images/
        ├── logo/       ← شعار الموقع
        ├── hero/       ← شرائح SVG احتياطية
        ├── gallery/
        └── products/   ← صور المنتجات (الأهم)
            ├── bridal/
            ├── valentine/
            ├── graduation/
            ├── luxury-boxes/
            ├── special/
            ├── bridal-holders-natural/
            ├── bridal-holders-artificial/
            ├── masks/          ← أضف صورك هنا
            └── misc/           ← صور احتياطية قديمة
```

## لوحة صاحب المتجر

| | |
|---|---|
| الرابط | `index.html#/owner` |
| PIN | `2025` |
| توكن سري | راجع `CONFIG.admin.token` في `script.js` |
| رابط مباشر | `index.html#/owner?token=YOUR_TOKEN` |

## إعدادات سريعة

عدّل في `script.js` → `CONFIG`:

- `whatsapp` — رقم الواتساب
- `phone` — رقم العرض
- `admin.pin` / `admin.token` — دخول المالك
- `social` — روابط السوشيال

## ملاحظة GitHub

- لا ترفع مجلد `assets/video/` (محفوظ واتساب — مستبعد في `.gitignore`).
- إذا كان حجم الصور كبيراً جداً، استخدم [Git LFS](https://git-lfs.github.com/) أو اضغط الصور قبل الرفع.
