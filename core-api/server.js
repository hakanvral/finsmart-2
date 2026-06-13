require('dotenv').config();

const express = require('express');
const multer = require('multer');
const amqp = require('amqplib');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const app = express();
app.use(cors());
app.use(express.json()); 

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const RABBITMQ_URL = process.env.RABBITMQ_URL;
const QUEUE_NAME = 'finsmart_raw_excel_queue';
const JWT_SECRET = process.env.JWT_SECRET || 'finsmart-super-gizli-anahtar'; 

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

// 1. KAYIT OL (REGISTER)
app.post('/api/auth/register', async (req, res) => {
    try {
        const { firstName, lastName, email, password, companyName } = req.body;

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: 'Bu e-posta adresi sistemde zaten kayıtlı.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newTenant = await prisma.tenant.create({
            data: {
                name: companyName,
                users: {
                    create: {
                        firstName,
                        lastName,
                        email,
                        password: hashedPassword
                    }
                }
            },
            include: { users: true }
        });

        const newUser = newTenant.users[0];

        const token = jwt.sign(
            { userId: newUser.id, tenantId: newTenant.id, email: newUser.email },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({
            message: 'Kayıt başarılı. Şirket hesabınız oluşturuldu.',
            token,
            user: { id: newUser.id, firstName: newUser.firstName, lastName: newUser.lastName, email: newUser.email },
            tenant: { id: newTenant.id, name: newTenant.name }
        });

    } catch (error) {
        console.error("Kayıt Hatası:", error);
        res.status(500).json({ error: 'Kayıt işlemi sırasında sunucu hatası oluştu.' });
    }
});

// 2. GİRİŞ YAP (LOGIN)
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await prisma.user.findUnique({
            where: { email },
            include: { tenant: true }
        });

        if (!user) {
            return res.status(401).json({ error: 'Geçersiz e-posta veya şifre.' });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Geçersiz e-posta veya şifre.' });
        }

        const token = jwt.sign(
            { userId: user.id, tenantId: user.tenant.id, email: user.email },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(200).json({
            message: 'Giriş başarılı.',
            token,
            user: { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email },
            tenant: { id: user.tenant.id, name: user.tenant.name }
        });

    } catch (error) {
        console.error("Giriş Hatası:", error);
        res.status(500).json({ error: 'Giriş işlemi sırasında sunucu hatası oluştu.' });
    }
});

// 3. EXCEL YÜKLEME (DİNAMİK TENANT)
app.post('/api/upload', upload.single('file'), async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'Lütfen bir dosya yükleyin.' });

    const tenantId = req.body.tenantId;
    if (!tenantId) {
        return res.status(401).json({ error: 'Kimlik doğrulama hatası: Şirket bilgisi (tenantId) bulunamadı.' });
    }

    try {
        const payload = {
            filename: req.file.originalname,
            content: req.file.buffer.toString('base64'),
            tenant_id: tenantId, 
            software_type: req.body.softwareType || 'standart'
        };
        
        await sendToQueue(payload);
        res.status(202).json({ message: 'Dosyanız başarıyla alındı. Dönüştürme işlemi arka planda başlatıldı.' });
    } catch (error) {
        console.error("API Upload Hatası:", error);
        res.status(500).json({ error: 'Sistem hatası oluştu.' });
    }
});

app.listen(3001, () => console.log('Finsmart Core API 3001 portunda çalışıyor.'));