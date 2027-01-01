# DevGuard RTL 0.3.0
Local HTML and CSS direction checks for horizontal layouts. Python 3.10+ with no external dependencies. Apache-2.0.
## التشغيل
من مجلد الأداة شغّل الأوامر التالية واستبدل المسار الأخير بمجلد مشروعك.
```sh
python -m unittest -v
python guard.py examples/before.html
python guard.py examples/after.html --strict
python guard.py ../my-college > report.json
```
The JSON report identifies files, lines and review suggestions. Strict mode exits 1 for findings. Empty input exits 2. Use UTF-8. No data is sent.
## حدود الفحص
- RTL001 يراجع اتجاه الصفحة عند تحديد لغة عربية أو فارسية أو عبرية أو أردية في عنصر html.
- RTL101 يراجع الهوامش والحشو والحدود والتموضع الجانبي. RTL102 يراجع محاذاة النص.
- في العربية تبدأ القراءة من اليمين. اختر start لبداية السطر وend لنهايته. قد يكون تثبيت العنصر على جهة محددة مقصوداً.
- الفحص تقريبي وقد ينتج إنذارات خاطئة أو يفوت حالات. ملف guard.py لا يشغّل المتصفح ولا يفسر JSX أو TSX أو الأنماط الديناميكية. رقم السطر للنمط المضمن يشير إلى بداية الوسم.
- يتجاهل المجلدات المعتادة للبناء والتبعيات. لا ترفع تقريراً يتضمن مسارات خاصة.
## Contributing
Open a minimal reproducible case with expected and actual output. Remove private content. Include a regression test and an example that should pass. Run the commands above before requesting review.

## React & TypeScript
```sh
npm ci --ignore-scripts
node --test react.test.cjs
node react.cjs examples --strict
```
استبدل examples بمجلد التطبيق. المثال يحتوي عمداً على ثلاثة تنبيهات. يفحص المحلل بنية JSX وTSX والأنماط المكتوبة مباشرة أو المعرّفة بنوع CSSProperties في JS وTS. لا يحل قيم المتغيرات أو خصائص الانتشار ولا يتحقق من صحة الأنواع.
## قياس العرض
```sh
python -m pip install playwright
python -m playwright install chromium
python mobile.py examples/mobile.html
python mobile.py examples/after.html
```
استخدم صفحات HTML محلية موثوقة. القياس بعرض 360 و390 بكسل في Chromium مع تعطيل JavaScript والاتصال الخارجي. يقيس تجاوز عرض المستند فقط. لا يشغّل تطبيقات React الديناميكية. يرجع 1 عند التجاوز. يمكن تحديد مسار المتصفح عبر CHROMIUM_PATH.

## لوحة المراجعة
افتح dashboard.html في متصفح يدعم JavaScript. تعرض اللوحة عند البدء مثال React. جرّب استيراد examples/web.json أو examples/phone.json. لكل تقرير قائمة مستقلة وحالات مراجعة يدوية. اختر اسماً يميز المشروع عند إنشاء التقرير.
```sh
python guard.py ../my-college > college-web.json
node react.cjs ../my-college > college-react.json
python mobile.py examples/mobile.html > phone.json
python dashboard_test.py
```
يقتصر الاستيراد على 3 ميغابايت للتقرير. يُحفظ سجل المراجعة محلياً حسب دعم المتصفح للتخزين. عند مشاركة جهاز أو التعامل مع مسارات حساسة احذف التقارير بعد التصدير. لا تنفذ اللوحة الفحص بنفسها.
