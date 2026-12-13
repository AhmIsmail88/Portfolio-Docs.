# Portfolio

الـ repo ده هو المكان الوحيد اللي ملفاتك متخزنة فيه. من أي جهاز تقدر تفتح github.com وتشوف ملفاتك وتنزّلها وترفع عليها، والموقع بيتحدث لوحده بعد أي تعديل.

## إضافة مشروع جديد (من أي متصفح)
1. افتح الـ repo، وبعدين ادخل `projects/`.
2. **Add file → Upload files**، وارفع الملفات في فولدر جديد زي `projects/02-project-name/`. جواه:
   - `info.json`: انسخه من `01-sample-project` وعدّل البيانات.
   - `design/`، `shop-drawings/`، `site/`: صور (jpg/png) أو PDF. **دول بس اللي بيظهروا على الموقع** (بتوقيع صغير وبدقة عرض بس).
   - `originals/`: أي ملفات أصلية (DWG، RVT، PDF كامل الدقة...). **بتفضل في الـ repo الخاص بس ومش بتتنشر أبداً.**
3. اضغط **Commit changes**. الموقع يتحدث خلال دقيقة أو اتنين.

> رفع الملفات من المتصفح حده الأقصى 25MB للملف الواحد. لو الملف أكبر من كده، اضغطه أو قسّمه.

## الـ CV (تحديث تلقائي)
- **الأفضل:** اكتب الـ CV على Google Docs، أو ارفعه PDF على Google Drive. اضبط المشاركة على *Anyone with the link → Viewer*، وحط الرابط في `cv_url` جوه `site.config.json`.
  - Google Docs: أي تعديل تعمله بيظهر فوراً في الملف اللي الزائر بيحمّله.
  - Google Drive PDF: لو عايز تحدّثه استخدم **Manage versions → Upload new version**، عشان الرابط يفضل زي ما هو.
- **بديل:** حط ملف PDF في `cv/`، وارفع ملف جديد بنفس الاسم كل ما تعدّل.

## تعديل بياناتك
`site.config.json`: الاسم، المسمى الوظيفي، النبذة، الأرقام، المهارات، الإيميل، التوقيع، ورابط الـ CV.

## إخفاء مشروع
اكتب `"hidden": true` جوه `info.json` بتاع المشروع.

## Cloudflare Pages
- Build command: `pip install -r requirements.txt && python build.py`
- Build output directory: `dist`
- Environment variable: `PYTHON_VERSION` = `3.12`
