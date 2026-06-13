const amqp = require('amqplib');
const xlsx = require('xlsx');
require('dotenv').config();

// Prisma 7 Standart PostgreSQL Adaptör Kurulumu
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const RABBITMQ_URL = process.env.RABBITMQ_URL;
const QUEUE_NAME = 'finsmart_raw_excel_queue';

// Türkiye'deki popüler ERP/Muhasebe yazılımlarının standart Excel çıktı başlıkları
const COLUMN_MAPPERS = {
    'logo': {
        accountCode: 'Hesap Kodu',
        accountName: 'Hesap Adı',
        description: 'Satır Açıklaması',
        documentNo: 'Belge No',
        transactionDate: 'Tarih',
        debitAmount: 'Borç',
        creditAmount: 'Alacak'
    },
    'luca': {
        accountCode: 'Hsp. Kodu',
        accountName: 'Hsp. Adı',
        description: 'Açıklama',
        documentNo: 'Fiş/Evrak No',
        transactionDate: 'Fiş Tarihi',
        debitAmount: 'Borç Tutarı',
        creditAmount: 'Alacak Tutarı'
    },
    'mikro': {
        accountCode: 'Kodu',
        accountName: 'İsmi',
        description: 'Evrak Açıklama',
        documentNo: 'Evrak Seri Sıra',
        transactionDate: 'Kayıt Tarihi',
        debitAmount: 'Borç Bakiye',
        creditAmount: 'Alacak Bakiye'
    },
    'sap': {
        accountCode: 'G/L Hesabı',
        accountName: 'G/L Hesap Adı',
        description: 'Metin',
        documentNo: 'Belge No',
        transactionDate: 'Kayıt Tarihi',
        debitAmount: 'Borç',
        creditAmount: 'Alacak'
    },
    'zirve': {
        accountCode: 'Hesap Kodu',
        accountName: 'Hesap Adı',
        description: 'Açıklama',
        documentNo: 'Fiş No',
        transactionDate: 'Tarih',
        debitAmount: 'Borç',
        creditAmount: 'Alacak'
    },
    'standart': {
        accountCode: 'Hesap Kodu',
        accountName: 'Hesap Adı',
        description: 'Açıklama',
        documentNo: 'Fiş No',
        transactionDate: 'Fiş Tarihi',
        debitAmount: 'Borç Tutarı',
        creditAmount: 'Alacak Tutarı'
    }
};

function parseDate(dateStr) {
    if (!dateStr) return new Date();
    if (typeof dateStr === 'number') {
        return new Date(Math.round((dateStr - 25569) * 86400 * 1000));
    }
    const parts = dateStr.split(/[./-]/);
    if (parts.length === 3) {
        return new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
    }
    return new Date(dateStr);
}

function parseAmount(amountStr) {
    if (!amountStr) return 0.00;
    if (typeof amountStr === 'number') return amountStr;
    const cleanStr = amountStr.toString().replace(/\./g, '').replace(',', '.');
    return parseFloat(cleanStr) || 0.00;
}

async function startWorker() {
    try {
        const connection = await amqp.connect(RABBITMQ_URL);
        const channel = await connection.createChannel();
        
        await channel.assertQueue(QUEUE_NAME, { durable: true });
        channel.prefetch(1);
        
        console.log(`[*] ${QUEUE_NAME} kuyruğu dinleniyor. Çıkmak için CTRL+C'ye basın.`);

        channel.consume(QUEUE_NAME, async (msg) => {
            if (msg !== null) {
                try {
                    const payload = JSON.parse(msg.content.toString());
                    const softwareType = payload.software_type || 'standart';
                    
                    console.log(`[+] Yeni dosya alındı: ${payload.filename} (Yazılım: ${softwareType.toUpperCase()})`);

                    const fileBuffer = Buffer.from(payload.content, 'base64');
                    const workbook = xlsx.read(fileBuffer, { type: 'buffer' });
                    const sheetName = workbook.SheetNames[0]; 
                    const rawData = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

                    // Seçilen yazılım tipine göre doğru eşleştiriciyi (mapper) çekiyoruz
                    const mapper = COLUMN_MAPPERS[softwareType] || COLUMN_MAPPERS['standart'];

                    // Verileri dinamik olarak haritalandırıyoruz (Normalizasyon)
                    const transactions = rawData.map(row => ({
                        tenantId: payload.tenant_id,
                        accountCode: row[mapper.accountCode]?.toString() || null,
                        accountName: row[mapper.accountName] || null,
                        description: row[mapper.description] || null,
                        documentNo: row[mapper.documentNo]?.toString() || null,
                        transactionDate: parseDate(row[mapper.transactionDate]),
                        debitAmount: parseAmount(row[mapper.debitAmount]),
                        creditAmount: parseAmount(row[mapper.creditAmount]),
                    }));

                    if (transactions.length > 0) {
                        const result = await prisma.transaction.createMany({
                            data: transactions,
                            skipDuplicates: true,
                        });
                        console.log(`    -> [BAŞARILI] Veritabanına ${result.count} adet normalize edilmiş işlem kaydedildi.`);
                    } else {
                        console.log(`    -> [UYARI] Dosyada işlenecek satır bulunamadı.`);
                    }

                    channel.ack(msg);

                } catch (error) {
                    console.error('[-] Dosya işlenirken hata oluştu:', error);
                    channel.nack(msg, false, false);
                }
            }
        }, { noAck: false });

    } catch (error) {
        console.error('RabbitMQ Bağlantı Hatası:', error);
    }
}

startWorker();