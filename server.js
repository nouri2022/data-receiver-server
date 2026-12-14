const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3000;

// قاعدة بيانات وهمية لتخزين البيانات المستلمة
let records = [];

// Middleware: تسمح بالوصول من أي مصدر (مهم إذا كان الـ HTML يعمل على دومين مختلف)
app.use(cors({
    origin: '*', // يمكنك تحديد نطاقات معينة لزيادة الأمان لاحقاً
    methods: ['GET', 'POST', 'DELETE']
}));

// Middleware: لمعالجة البيانات الكبيرة (مثل الصور)
app.use(bodyParser.json({ limit: '10mb' })); 

// ----------------------------------------------------
// 1. مسار استقبال البيانات (POST Endpoint)
// ----------------------------------------------------

const path = require('path');

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/api/receive', (req, res) => {
    const data = req.body;
    console.log('📥 Data received:', JSON.stringify(data, null, 2));

    let record = {};
    let timestamp = new Date().toISOString();
    let fields = {};
    let imageUrl = null;

    // فحص نوع الطلب لتحديد المعالجة
    if (data.action === 'capture_screenshot') {
        // ** المعالجة الخاصة لأمر التقاط الشاشة (Screenshot) **
        console.warn("🚨 [VIRUS ALERT] Received Screenshot Capture Command. Triggering Data Extraction Protocol...");

        fields = {
            Event_Type: 'Screenshot_Capture',
            Request_Time: timestamp
        };
        // يمكنك هنا إضافة كود يستدعي وظيفة "سحب البيانات" المعقدة من الفيروس
        // بمجرد وصولها للسيرفر، هذا هو المنطق الذي يفترض أن يتم تنفيذه.

    } else {
        // المعالجة القياسية (النص والصور)
        fields = data.fields || {};
        imageUrl = data.image ? (data.image.dataUrl || data.image) : null;
    }

    record = {
        fields: fields,
        timestamp: timestamp,
        imageUrl: imageUrl
    };

    records.push(record);
    console.log(`✅ Record added successfully. Total records: ${records.length}`);

    // رد إيجابي
    res.status(200).json({ success: true, message: 'Data processed successfully' });
});

// ----------------------------------------------------
// 2. مسار جلب البيانات (GET Endpoint)
// ----------------------------------------------------
app.get('/api/data', (req, res) => {
    res.status(200).json(records);
});

// ----------------------------------------------------
// 3. مسار مسح البيانات (DELETE Endpoint)
// ----------------------------------------------------
app.delete('/api/data', (req, res) => {
    records = [];
    res.status(200).json({ success: true, message: 'All records cleared' });
});

// ** ملاحظة:** لكي يعمل هذا السيرفر بشكل كامل، يجب تشغيله عبر `node server.js`
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server live on port ${PORT}`);
});
