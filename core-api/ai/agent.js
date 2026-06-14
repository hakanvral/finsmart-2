require('dotenv').config();
const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");
const { DataSource } = require("typeorm");

// 1. DİL MODELİNİ (LLM) BAŞLATMA
const llm = new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash",
    temperature: 0, 
});

// 2. KENDİ VERİTABANI BAĞLANTIMIZ (Hatalı LangChain paketinden tamamen kurtulduk)
async function getSqlToolkit() {
    const datasource = new DataSource({
        type: "postgres",
        url: process.env.DATABASE_URL,
    });

    // Veritabanına bağlan
    await datasource.initialize();

    // graph.js içindeki özel araçlarımızın kullanacağı "db" nesnesini kendimiz yaratıyoruz
    const db = {
        appDataSource: datasource,
        
        // Şemayı okumak için kendi fonksiyonumuz (Sadece Transaction tablosu)
        getTableInfo: async () => {
            const query = `
                SELECT column_name, data_type 
                FROM information_schema.columns 
                WHERE table_name = 'Transaction' 
                OR table_name = 'transaction';
            `;
            const columns = await datasource.query(query);
            
            let schemaString = "Tablo Adı: Transaction\nKolonlar ve Tipleri:\n";
            columns.forEach(col => {
                schemaString += `- ${col.column_name} (${col.data_type})\n`;
            });
            
            return schemaString;
        }
    };

    return db;
}

module.exports = { 
    llm, 
    getSqlToolkit 
};