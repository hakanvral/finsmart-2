require('dotenv').config();

const express = require('express');
const multer = require('multer');
const amqp = require('amqplib');
const cors = require('cors');

const app = express();
app.use(cors());

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const RABBITMQ_URL = process.env.RABBITMQ_URL;
const QUEUE_NAME = 'finsmart_raw_excel_queue';

async function sendToQueue(data) {
    try {
        const connection = await amqp.connect(RABBITMQ_URL);
        const channel = await connection.createChannel();
        await channel.assertQueue(QUEUE_NAME, { durable: true });
        
        channel.sendToQueue(QUEUE_NAME, Buffer.from(JSON.stringify(data)), { persistent: true });
        console.log(`[x] Kuyruğa eklendi: ${data.filename} (${data.software_type})`);
        
        setTimeout(() => connection.close(), 500);
    } catch (error) {
        console.error('RabbitMQ Bağlantı Hatası:', error);
    }
}

// upload.single('file') middleware'i hem dosyayı hem de req.body'yi hazır hale getirir
app.post('/api/upload', upload.single('file'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'Lütfen bir dosya yükleyin.' });

    try {
        const payload = {
            filename: req.file.originalname,
            content: req.file.buffer.toString('base64'),
            tenant_id: '062e51e2-3d4d-4f39-8118-5b4e8db92b00',            // Frontend'den gelen softwareType parametresini yakalayıp kuyruğa gönderiyoruz
            software_type: req.body.softwareType || 'standart'
        };
        
        await sendToQueue(payload);
        res.status(202).json({ message: 'Dosyanız başarıyla alındı. Akıllı CFO arka planda dönüştürme işlemini başlattı.' });
    } catch (error) {
        console.error("API Upload Hatası:", error);
        res.status(500).json({ error: 'Sistem hatası oluştu.' });
    }
});

app.listen(3001, () => console.log('Finsmart Core API 3001 portunda çalışıyor.'));