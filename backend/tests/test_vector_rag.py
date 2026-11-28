import pytest
from backend.ml.vector_rag import get_vector_rag
from backend.ml.llm_copilot import get_copilot

def test_vector_rag_search():
    rag = get_vector_rag()
    results = rag.search("tachyphylaxis anti-VEGF switch", top_k=2)
    
    assert "results" in results
    assert len(results["results"]) > 0
    
    top_doc = results["results"][0]
    assert "title" in top_doc
    assert "citation" in top_doc
    assert top_doc["relevance_percentage"] > 0
    print(f"✅ Vector RAG Test Passed! Match: {top_doc['title']} ({top_doc['relevance_percentage']}%)")

def test_copilot_rag_integration():
    copilot = get_copilot()
    active_context = {
        "patient": {"patient_id": 1, "age": 72, "gender": "M", "diagnosis_code": "H35.31"},
        "temporal": {"injection_history": [{"drug": "Eylea"}], "bcva_history": [{"bcva_value": 70}]},
        "prediction": {"tachyphylaxis_probability": 0.75}
    }
    
    res = copilot.ask(active_context, "What is the protocol for anti-VEGF tachyphylaxis?")
    assert "response" in res
    assert "rag_sources" in res
    assert len(res["rag_sources"]) > 0
    print(f"✅ Copilot Integration Test Passed! Sources retrieved: {len(res['rag_sources'])}")
