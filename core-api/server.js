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
const { createFinsmartAgent } = require('./ai/graph');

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
app.get('/api/upload/history', async (req, res) => {
    const { tenantId } = req.query;
    if (!tenantId) return res.status(400).json({ error: 'tenantId gereklidir.' });

    try {
        const history = await prisma.uploadLog.findMany({
            where: { tenantId: tenantId },
            include: {
                user: {
                    select: { firstName: true, lastName: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.status(200).json(history);
    } catch (error) {
        console.error("Geçmiş çekme hatası:", error);
        res.status(500).json({ error: 'Geçmiş verileri çekilemedi.' });
    }
});

// ==========================================
// 4. CFO METRİKLERİ VE DASHBOARD VERİSİ
// ==========================================
app.get('/api/dashboard/metrics', async (req, res) => {
    const { tenantId } = req.query;

    if (!tenantId) {
        return res.status(400).json({ error: 'tenantId parametresi zorunludur.' });
    }

    console.log(`[METRİKLER] İstek Geldi -> Şirket ID: ${tenantId}`);

    try {
        const transactions = await prisma.transaction.findMany({
            where: { tenantId: tenantId }
        });

        console.log(`[METRİKLER] Veritabanından çekilen işlem sayısı: ${transactions.length}`);

        // EĞER VERİ YOKSA SIFIR DÖNDÜR
        if (transactions.length === 0) {
            console.log(`[UYARI] Bu şirket için veritabanında hiç kayıt bulunamadı!`);
            return res.status(200).json({
                meta: { totalTransactions: 0, tenantId },
                metrics: { totalRevenue: "0.00", totalExpenses: "0.00", netProfit: "0.00", profitabilityMargin: "0%" }
            });
        }

        let totalRevenue = 0; 
        let totalExpenses = 0; 

        transactions.forEach(tx => {
            // Prisma Decimal veri tipini güvenli bir şekilde Number'a çeviriyoruz
            const debit = tx.debitAmount ? Number(tx.debitAmount) : 0;
            const credit = tx.creditAmount ? Number(tx.creditAmount) : 0;
            
            // Hesap kodundaki olası boşlukları temizliyoruz (Örn: " 600.01 " -> "600.01")
            const code = tx.accountCode ? tx.accountCode.toString().trim() : '';

            if (code.startsWith('6')) {
                totalRevenue += (credit - debit); 
            } else if (code.startsWith('7')) {
                totalExpenses += (debit - credit);
            }
        });

        const netProfit = totalRevenue - totalExpenses;
        const profitabilityMargin = totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(2) : 0;

        console.log(`[HESAPLANDI] Gelir: ${totalRevenue}, Gider: ${totalExpenses}, Net: ${netProfit}`);

        res.status(200).json({
            meta: { totalTransactions: transactions.length, tenantId },
            metrics: {
                totalRevenue: totalRevenue.toFixed(2),
                totalExpenses: totalExpenses.toFixed(2),
                netProfit: netProfit.toFixed(2),
                profitabilityMargin: `${profitabilityMargin}%`
            }
        });

    } catch (error) {
        console.error("Metrik Hesaplama Hatası:", error);
        res.status(500).json({ error: 'Finansal metrikler hesaplanırken sunucu hatası oluştu.' });
    }
});



app.post('/api/chat', async (req, res) => {
    const { message, tenantId } = req.body;

    if (!message || !tenantId) {
        return res.status(400).json({ error: 'Mesaj ve tenantId zorunludur.' });
    }

    try {
        console.log(`[AI AGENT] Soru geldi: "${message}" (Şirket: ${tenantId})`);
        
        // Ajanı başlatıyoruz
        const agent = await createFinsmartAgent();
        
        // Ajanın tenantId'yi bilmesi için soruyu modifiye ediyoruz (Güvenlik Önlemi)
        const contextualMessage = `Benim şirket ID'm (tenantId): ${tenantId}. Soru: ${message}`;

        // LangGraph iş akışını tetikliyoruz
        const result = await agent.invoke(
            { messages: [["user", contextualMessage]] }
        );

        // Sonucu alıp Frontend'e gönderiyoruz
        const finalAnswer = result.messages[result.messages.length - 1].content;
        
        res.status(200).json({ answer: finalAnswer });

    } catch (error) {
        console.error("[AI AGENT HATASI]:", error);
        res.status(500).json({ error: 'Yapay zeka analizi sırasında bir hata oluştu.' });
    }
});
app.listen(3001, () => {
    console.log('Finsmart Core API 3001 portunda çalışıyor.');
});