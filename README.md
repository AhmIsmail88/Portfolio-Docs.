# Portfolio

## إضافة مشروع جديد (من أي متصفح)
1. افتح الـ repo على github.com ثم ادخل على `projects/`.
2. **Add file → Upload files**، وارفع الملفات في فولدر جديد زي `projects/02-project-name/`. جواه:
   - `info.json`: انسخه من `01-sample-project` وعدّل البيانات.
   - `design/`، `shop-drawings/`، `site/`: صور (jpg/png) أو PDF.
3. اضغط **Commit changes**. الموقع هيتحدث لوحده خلال دقيقة أو اتنين.

## تعديل بياناتك
- `site.config.json`: الاسم، المسمى الوظيفي، النبذة، المهارات، الإيميل، ونص العلامة المائية.
- `cv/`: حط فيه ملف CV واحد بصيغة PDF. ده الملف الوحيد اللي الزائر يقدر يحمّله.

## إخفاء مشروع
اكتب `"hidden": true` جوه `info.json` بتاع المشروع.

## Cloudflare Pages
- Build command: `pip install -r requirements.txt && python build.py`
- Build output directory: `dist`
