const { createReactAgent } = require("@langchain/langgraph/prebuilt");
const { SystemMessage } = require("@langchain/core/messages");
// Hata veren paketler yerine, Çekirdek (Core) kütüphaneden DynamicTool çekiyoruz:
const { DynamicTool } = require("@langchain/core/tools");
const { llm, getSqlToolkit } = require("./agent");

async function createFinsmartAgent() {
    // 1. Veritabanı bağlantısı başlatılıyor
    const db = await getSqlToolkit();
    
    // ==========================================
    // 2. KENDİ ÖZEL ARAÇLARIMIZI YAZIYORUZ (MCP SUNUCU MANTIĞI)
    // ==========================================

    // Araç 1: Şema Okuyucu (Ajan tabloda hangi kolonlar var buradan öğrenecek)
    const getTableSchemaTool = new DynamicTool({
        name: "get_table_schema",
        description: "Veritabanındaki 'Transaction' tablosunun kolonlarını ve şemasını getirir. SQL yazmadan önce HER ZAMAN bu aracı kullan.",
        func: async () => {
            console.log("[AI AGENT TOOL] get_table_schema called");
            const info = await db.getTableInfo(["Transaction"]);
            console.log("[AI AGENT TOOL] Schema returned:\n", info);
            return info;
        }
    });

    // Araç 2: SQL Çalıştırıcı (Ajan yazdığı sorguyu buradan veritabanına atacak)
    const executeSqlQueryTool = new DynamicTool({
        name: "execute_sql_query",
        description: "Geçerli bir PostgreSQL SELECT sorgusu çalıştırır ve JSON sonucu döndürür. Girdi olarak sadece saf SQL sorgusu verin.",
        func: async (sqlQuery) => {
            console.log(`[AI AGENT TOOL] execute_sql_query called with: "${sqlQuery}"`);
            try {
                // KATI GÜVENLİK DUVARI: Sadece SELECT sorgularına izin veriyoruz!
                if (!sqlQuery.trim().toUpperCase().startsWith("SELECT")) {
                    console.log("[AI AGENT TOOL] Security block: Query must start with SELECT");
                    return "HATA: Güvenlik politikası gereği sadece SELECT sorguları çalıştırabilirsiniz. UPDATE, DELETE veya INSERT yasaktır.";
                }
                const result = await db.appDataSource.query(sqlQuery);
                console.log("[AI AGENT TOOL] Query executed successfully. Result row count:", result.length);
                return JSON.stringify(result);
            } catch (error) {
                console.error("[AI AGENT TOOL] SQL Error:", error.message);
                // Hata olursa ajana hatayı geri döndür ki kendi kendini düzeltebilsin (Self-healing)
                return `SQL Hatası: ${error.message}. Lütfen kolon isimlerini kontrol edip sorguyu düzelterek tekrar deneyin.`;
            }
        }
    });

    const tools = [getTableSchemaTool, executeSqlQueryTool];

    // ==========================================
    // 3. AJANIN KİMLİĞİ VE KURALLARI
    // ==========================================
    const systemPrompt = new SystemMessage(`
        Sen 'Finsmart' adında uzman bir CFO ve finansal veri analistisin.
        
        İZLEYECEĞİN ADIMLAR:
        1. Önce "get_table_schema" aracını çağırarak Transaction tablosunun yapısını ve kolonlarını öğren.
        2. Kullanıcının sorusunu cevaplamak için doğru SQL sorgusunu yaz.
        3. Yazdığın SQL sorgusunu "execute_sql_query" aracına göndererek çalıştır.
        4. Gelen JSON verisini analiz edip kullanıcıya finansal bir dille açıkla.

        KATI KURALLAR:
        - GÜVENLİK VE UYUMLULUK: PostgreSQL büyük/küçük harf duyarlıdır. SQL sorgusunda geçen TÜM tablo isimlerini ve kolon isimlerini çift tırnak (double quotes) içine ALMALISIN! (Örn: "Transaction", "tenantId", "debitAmount", "creditAmount", "accountCode", "accountName", "documentNo", "transactionDate"). Çift tırnaksız yazılan sorgular PostgreSQL'de hata verecektir.
        - Kullanıcının sorusunda "tenantId" (Şirket ID'si) verilmişse, SQL sorgunda WHERE koşuluna MUTLAKA bunu ekle! (Örn: WHERE "tenantId" = 'xyz')
        - Tabloda "debitAmount" (Borç/Gider) ve "creditAmount" (Alacak/Gelir) kolonları vardır. Giderleri toplarken "debitAmount", gelirleri toplarken "creditAmount" kullan.
        - Cevapların her zaman Türkçe, profesyonel, net ve finansal jargona uygun olmalı. Tutarlara ₺ (TL) simgesi koy.
    `);

    // 4. LangGraph ReAct Ajanını Derleme
    const agentExecutor = createReactAgent({
        llm: llm,
        tools: tools,
        messageModifier: systemPrompt,
    });

    return agentExecutor;
}

module.exports = { createFinsmartAgent };