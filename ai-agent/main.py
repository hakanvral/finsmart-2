from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv
import os

from typing import TypedDict
from langgraph.graph import StateGraph, END

# Langchain ve Google Gemini Araçları
from langchain_community.utilities import SQLDatabase
from langchain_google_genai import ChatGoogleGenerativeAI

load_dotenv()

app = FastAPI(title="Finsmart Akıllı CFO", version="1.0")

# ==========================================
# 1. VERİTABANI BAĞLANTISI
# ==========================================
db_url = os.getenv("DATABASE_URL")

# SQLAlchemy'nin hata vermemesi için URL'deki "?schema=public" kısmını temizliyoruz
if db_url and "?schema=" in db_url:
    db_url = db_url.split("?")[0]

if not db_url:
    raise ValueError("DATABASE_URL .env dosyasında bulunamadı!")

db = SQLDatabase.from_uri(db_url, include_tables=["tenants", "transactions"])

# ==========================================
# 2. YAPAY ZEKA MODELİ (GEMİNİ)
# ==========================================
llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0.1 # Finansal verilerde halüsinasyonu önlemek için düşük tutuyoruz
)

# ==========================================
# 3. LANGGRAPH (AJAN MİMARİSİ)
# ==========================================
# Ajanın hafızası (State)
class AgentState(TypedDict):
    question: str
    tenant_id: str   # ---> Bunu ekledik
    sql_query: str
    query_result: str
    answer: str

# Düğüm 1: Planlayıcı (Soruyu SQL'e Çevirir)
# Düğüm 1: Planlayıcı kısmını tamamen bununla değiştir:
def query_planner(state: AgentState):
    prompt = f"""
    Sen bir PostgreSQL ve Çift Taraflı Muhasebe (Double-Entry Bookkeeping) uzmanısın.
    
    Tablo Şeması: {db.get_table_info()}
    Kullanıcının Sorusu: {state['question']}
    Firma ID (Tenant): '{state['tenant_id']}'

    # main.py içindeki query_planner fonksiyonunu bul ve ÖNEMLİ KURALLAR kısmını şu şekilde güncelle:

    ÖNEMLİ KURALLAR:
    1. GÜVENLİK: SADECE belirtilen Firma ID'ye ait kayıtları getir. UUID tip hatası (invalid input syntax) almamak için sütunu metne çevirerek (cast) karşılaştır: WHERE tenant_id::text = '{state['tenant_id']}'
    2. TÜRKÇE: Metin aramalarında ILIKE yerine LOWER(sütun) LIKE LOWER('%kelime%') kullan ki Türkçe karakter sorunu yaşanmasın.
    3. MUHASEBE MANTIĞI: Giderler (Borç/debit) ile o giderin ödemesi (Alacak/credit) AYNI FİŞ NUMARASINDADIR (document_no). 
       Bir giderin HANGİ HESAPTAN ödendiğini bulmak için: Önce o giderin olduğu 'document_no'yu bul, sonra o fiş numarasındaki alacak bakiyesi veren (credit_amount > 0) hesapların adını (account_name) getir.
    4. Sadece çalıştırılabilir saf SQL kodunu döndür. Başına veya sonuna ```sql gibi markdown işaretleri ASLA ekleme.
    """
    sql = llm.invoke(prompt).content
    clean_sql = sql.replace("```sql", "").replace("```", "").strip()
    return {"sql_query": clean_sql}

# Düğüm 2: Çalıştırıcı (SQL'i Veritabanına Gönderir)
def query_executor(state: AgentState):
    try:
        result = db.run(state["sql_query"])
        return {"query_result": str(result)}
    except Exception as e:
        return {"query_result": f"Hata: {str(e)}"}

# Düğüm 3: Biçimlendirici (Gelen Veriyi CFO Gibi Yorumlar)
def answer_formatter(state: AgentState):
    prompt = f"""
    Sen profesyonel bir şirket CFO'susun. 
    Kullanıcının sorusu: {state['question']}
    Veritabanından gelen ham veri: {state['query_result']}
    
    Lütfen bu ham veriyi kullanarak soruyu profesyonel, net ve Türkçe bir kurumsal dille cevapla.
    """
    answer = llm.invoke(prompt).content
    return {"answer": answer}

# Grafı İnşa Ediyoruz
workflow = StateGraph(AgentState)

workflow.add_node("planner", query_planner)
workflow.add_node("executor", query_executor)
workflow.add_node("formatter", answer_formatter)

workflow.set_entry_point("planner")
workflow.add_edge("planner", "executor")
workflow.add_edge("executor", "formatter")
workflow.add_edge("formatter", END)

app_graph = workflow.compile()

# ==========================================
# 4. FASTAPI UÇ NOKTALARI (ENDPOINTS)
# ==========================================
class ChatRequest(BaseModel):
    question: str
    tenant_id: str

@app.get("/")
def read_root():
    return {"status": "online", "message": "Finsmart AI Agent çalışıyor."}

# @app.post("/api/chat") fonksiyonunun try bloğunun içini şu şekilde güncelle:
@app.post("/api/chat")
async def chat_with_cfo(request: ChatRequest):
    try:
        # Ajanı (Graph) tetikliyoruz ve tenant_id'yi içeri aktarıyoruz
        result = app_graph.invoke({
            "question": request.question,
            "tenant_id": request.tenant_id  # ---> Bunu ekledik
        })
        return {
            "answer": result["answer"],
            "debug_sql": result.get("sql_query", "SQL üretilemedi"),
            "debug_result": result.get("query_result", "Sonuç alınamadı")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)