import chromadb


client = chromadb.PersistentClient(
    path="chroma_db"
)

collection = client.get_or_create_collection(
    name="documents",
    metadata={
        "hnsw:space": "cosine"
    }
)


def add_document(
    user_id: int,
    document_id: int,
    filename: str,
    chunks,
    embeddings,
    company_id: int | None = None
):
    ids = [
        f"{document_id}_{i}"
        for i in range(len(chunks))
    ]

    metadatas = []
    texts = []

    for i, c in enumerate(chunks):
        is_dict = isinstance(c, dict)
        chunk_text = c["text"] if is_dict else str(c)
        page_num = c.get("page", 1) if is_dict else 1
        section = c.get("section", "General") if is_dict else "General"

        metadatas.append({
            "user_id": user_id,
            "owner_user_id": user_id,
            "company_id": company_id if company_id is not None else 0,
            "document_id": document_id,
            "filename": filename,
            "chunk_index": i,
            "page": page_num,
            "section": section
        })
        texts.append(chunk_text)

    collection.add(
        ids=ids,
        documents=texts,
        embeddings=embeddings.tolist(),
        metadatas=metadatas
    )


def search(
    query_embedding,
    n_results: int = 5,
    where: dict | None = None
):
    kwargs = {
        "query_embeddings": [
            query_embedding.tolist()
        ],
        "n_results": n_results,
        "include": [
            "documents",
            "metadatas",
            "distances"
        ]
    }

    if where:
        kwargs["where"] = where

    return collection.query(**kwargs)


def delete_document(
    document_id: int
):
    collection.delete(
        where={
            "document_id": document_id
        }
    )