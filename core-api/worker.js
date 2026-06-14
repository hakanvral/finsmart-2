require('dotenv').config();
const amqp = require('amqplib');
const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const RABBITMQ_URL = process.env.RABBITMQ_URL;
const QUEUE_NAME = 'finsmart_raw_excel_queue';

const COLUMN_MAPPERS = {
    luca: {
        accountCode: 'Hesap Kodu',
        accountName: 'Hesap Adı',
        description: 'Açıklama',
        documentNo: 'Fiş No',
        transactionDate: 'Tarih',
        debitAmount: 'Borç',
        creditAmount: 'Alacak'
    },
    standart: {
        accountCode: 'account_code',
        accountName: 'account_name',
        description: 'description',
        documentNo: 'document_no',
        transactionDate: 'date',
        debitAmount: 'debit',
        creditAmount: 'credit'
    }
};

function parseAmount(val) {
    if (!val) return 0.0;
    if (typeof val === 'number') return val;
    let clean = val.toString().replace(/\./g, '').replace(',', '.');
    let parsed = parseFloat(clean);
    return isNaN(parsed) ? 0.0 : parsed;
}

function parseDate(val) {
    if (!val) return new Date();
    if (typeof val === 'number') {
        return new Date((val - 25569) * 86400 * 1000);
    }
    const parts = val.toString().split('.');
    if (parts.length === 3) {
        return new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
    }
    return new Date(val);
}

async function startWorker() {
    try {
        const connection = await amqp.connect(RABBITMQ_URL);
        const channel = await connection.createChannel();
        await channel.assertQueue(QUEUE_NAME, { durable: true });
        channel.prefetch(1);

        console.log(`[*] ${QUEUE_NAME} kuyruğu dinleniyor...`);

        channel.consume(QUEUE_NAME, async (msg) => {
            if (msg !== null) {
                try {
                    const payload = JSON.parse(msg.content.toString());
                    const softwareType = payload.software_type || 'standart';
                    const tenantId = payload.tenant_id;
                    
                    console.log(`[+] Yeni dosya işleniyor: ${payload.filename} (Şirket UUID: ${tenantId})`);

                    const fileBuffer = Buffer.from(payload.content, 'base64');
                    const workbook = xlsx.read(fileBuffer, { type: 'buffer' });
                    const sheetName = workbook.SheetNames[0]; 
                    const sheet = workbook.Sheets[sheetName];
                    
                    // YENİ AKILLI KISIM: Excel'i satır satır dizi olarak oku
                    const rawAoa = xlsx.utils.sheet_to_json(sheet, { header: 1 });
                    
                    let headerRowIndex = 0; // Varsayılan olarak 1. satır (index 0)
                    
                    // Satırları tara, içinde 'Borç' veya 'Hesap Kodu' kelimeleri geçen satırı "Başlık Satırı" olarak işaretle
                    for (let i = 0; i < rawAoa.length; i++) {
                        const rowString = (rawAoa[i] || []).join(' ').toLowerCase();
                        if (rowString.includes('hesap kodu') || rowString.includes('borç') || rowString.includes('account_code')) {
                            headerRowIndex = i;
                            console.log(`    -> Akıllı Algılama: Gerçek tablo başlıkları ${i + 1}. satırda bulundu!`);
                            break;
                        }
                    }

                    // Artık verileri okurken o bulduğumuz başlık satırından (headerRowIndex) okumaya başlıyoruz
                    const rawData = xlsx.utils.sheet_to_json(sheet, { range: headerRowIndex });

                    const mapper = COLUMN_MAPPERS[softwareType] || COLUMN_MAPPERS['standart'];

                    const transactions = rawData.map(row => ({
                      tenantId: tenantId, 
                      accountCode: row[mapper.accountCode]?.toString() || null,
                      accountName: row[mapper.accountName] || null,
                      description: row[mapper.description] || null,
                      documentNo: row[mapper.documentNo]?.toString() || null,
                      transactionDate: parseDate(row[mapper.transactionDate]),
                      debitAmount: parseAmount(row[mapper.debitAmount]),
                      creditAmount: parseAmount(row[mapper.creditAmount]),
                    }));

                    if (transactions.length > 0) {
                        await prisma.transaction.createMany({
                            data: transactions,
                            skipDuplicates: true,
                        });
                        console.log(`    -> [BAŞARILI] ${tenantId} firmasına ${transactions.length} işlem eksiksiz kaydedildi.`);
                    } else {
                        console.log(`    -> [UYARI] Okunabilir bir veri satırı bulunamadı.`);
                    }

                    channel.ack(msg);
                } catch (error) {
                    console.error('[-] İşleme hatası:', error);
                    channel.nack(msg, false, false);
                }
            }
        }, { noAck: false });

    } catch (error) {
        console.error('Worker Başlatılamadı:', error);
        setTimeout(startWorker, 5000);
    }
}

startWorker();