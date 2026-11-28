import json
import os
import time
import math
import re
from typing import List, Dict, Any

class OphthalmicVectorRAG:
    """
    Vector DB RAG Engine for Ophthalmic Clinical Practice Guidelines.
    Indexes clinical literature, guidelines, and anti-VEGF protocols,
    performing cosine similarity vector search over TF-IDF / term-embedding space.
    """
    def __init__(self, data_path: str = None):
        if data_path is None:
            base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            data_path = os.path.join(base_dir, "data", "clinical_guidelines.json")
        
        self.data_path = data_path
        self.documents: List[Dict[str, Any]] = []
        self.vocab: Dict[str, int] = {}
        self.idf: Dict[str, float] = {}
        self.doc_vectors: List[List[float]] = []
        
        self._load_and_index()

    def _tokenize(self, text: str) -> List[str]:
        words = re.findall(r'\w+', text.lower())
        stopwords = {'the', 'a', 'an', 'and', 'or', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'it', 'that', 'this', 'if', 'be'}
        return [w for w in words if w not in stopwords and len(w) > 2]

    def _load_and_index(self):
        if not os.path.exists(self.data_path):
            print(f"⚠️ VectorRAG Warning: Guidelines file not found at {self.data_path}")
            return
        
        with open(self.data_path, "r", encoding="utf-8") as f:
            self.documents = json.load(f)
            
        N = len(self.documents)
        if N == 0:
            return

        # Build vocabulary & document frequency
        doc_tokens = []
        df: Dict[str, int] = {}
        for doc in self.documents:
            full_text = f"{doc.get('title', '')} {doc.get('category', '')} {doc.get('content', '')}"
            tokens = self._tokenize(full_text)
            doc_tokens.append(tokens)
            unique_tokens = set(tokens)
            for token in unique_tokens:
                df[token] = df.get(token, 0) + 1

        # Build vocab mapping
        self.vocab = {term: idx for idx, term in enumerate(df.keys())}
        
        # Calculate IDF
        for term, freq in df.items():
            self.idf[term] = math.log((N + 1) / (freq + 1)) + 1.0

        # Build Document TF-IDF Vectors
        self.doc_vectors = []
        for tokens in doc_tokens:
            vec = [0.0] * len(self.vocab)
            token_counts: Dict[str, int] = {}
            for t in tokens:
                token_counts[t] = token_counts.get(t, 0) + 1
            
            total_tokens = len(tokens) or 1
            for term, count in token_counts.items():
                if term in self.vocab:
                    idx = self.vocab[term]
                    tf = count / total_tokens
                    vec[idx] = tf * self.idf[term]
            
            # Normalize vector L2
            norm = math.sqrt(sum(x*x for x in vec)) or 1.0
            norm_vec = [x / norm for x in vec]
            self.doc_vectors.append(norm_vec)

    def _query_vector(self, query: str) -> List[float]:
        tokens = self._tokenize(query)
        vec = [0.0] * len(self.vocab)
        token_counts: Dict[str, int] = {}
        for t in tokens:
            token_counts[t] = token_counts.get(t, 0) + 1
        
        total_tokens = len(tokens) or 1
        for term, count in token_counts.items():
            if term in self.vocab:
                idx = self.vocab[term]
                tf = count / total_tokens
                vec[idx] = tf * self.idf[term]
        
        norm = math.sqrt(sum(x*x for x in vec)) or 1.0
        return [x / norm for x in vec]

    def search(self, query: str, top_k: int = 2, min_similarity: float = 0.05) -> Dict[str, Any]:
        """
        Perform vector cosine similarity search over clinical guidelines database.
        Returns top matching guidelines with similarity percentages and citations.
        """
        start_time = time.time()
        if not self.documents or not self.vocab:
            return {"results": [], "search_latency_ms": 0.0}

        q_vec = self._query_vector(query)
        
        scores = []
        for idx, doc_vec in enumerate(self.doc_vectors):
            # Cosine similarity between normalized vectors = dot product
            dot_product = sum(q_vec[i] * doc_vec[i] for i in range(len(q_vec)))
            if dot_product >= min_similarity:
                scores.append((idx, dot_product))
                
        # Sort by similarity descending
        scores.sort(key=lambda x: x[1], reverse=True)
        
        top_results = []
        for idx, score in scores[:top_k]:
            doc = self.documents[idx]
            top_results.append({
                "id": doc.get("id"),
                "title": doc.get("title"),
                "category": doc.get("category"),
                "content": doc.get("content"),
                "citation": doc.get("citation"),
                "similarity_score": round(score, 4),
                "relevance_percentage": int(round(score * 100))
            })

        latency_ms = round((time.time() - start_time) * 1000, 2)
        return {
            "results": top_results,
            "search_latency_ms": latency_ms
        }

# Singleton instance
_rag_instance = None

def get_vector_rag() -> OphthalmicVectorRAG:
    global _rag_instance
    if _rag_instance is None:
        _rag_instance = OphthalmicVectorRAG()
    return _rag_instance
