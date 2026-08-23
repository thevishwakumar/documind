from app.vectorstore.chroma_service import (
    add_document,
    search,
    delete_document
)


class VectorService:

    @staticmethod
    def index_document(
        user_id: int,
        document_id: int,
        filename: str,
        chunks,
        embeddings,
        company_id: int | None = None
    ):
        add_document(
            user_id=user_id,
            document_id=document_id,
            filename=filename,
            chunks=chunks,
            embeddings=embeddings,
            company_id=company_id
        )

    @staticmethod
    def search_documents(
        user_id: int,
        company_id: int | None,
        role: str,
        embedding,
        limit: int = 15,
        max_distance: float = 0.85
    ):
        # Multi-Tenant Authorization Scope Filtering:
        # - NORMAL_USER -> filter by owner_user_id and company_id=0
        # - COMPANY_ADMIN / EMPLOYEE -> filter by company_id
        # - SUPER_ADMIN -> filter by company_id if assigned, else owner_user_id
        if role == "NORMAL_USER":
            where_filter = {
                "$and": [
                    {"owner_user_id": user_id},
                    {"company_id": 0}
                ]
            }
        elif company_id and company_id > 0 and role in ("COMPANY_ADMIN", "EMPLOYEE", "SUPER_ADMIN"):
            where_filter = {"company_id": company_id}
        else:
            where_filter = {"owner_user_id": user_id}

        results = search(
            query_embedding=embedding,
            n_results=limit,
            where=where_filter
        )

        documents = results.get("documents", [[]])
        metadatas = results.get("metadatas", [[]])
        distances = results.get("distances", [[]])

        if (
            not documents
            or not documents[0]
            or not distances
            or not distances[0]
        ):
            return {
                "documents": [[]],
                "metadatas": [[]],
                "distances": [[]]
            }

        # Filter by max_distance threshold and sort by relevance ascending
        combined = []
        for document, metadata, distance in zip(
            documents[0],
            metadatas[0],
            distances[0]
        ):
            if distance <= max_distance:
                combined.append((document, metadata, distance))

        # Fallback: if nothing matches threshold but results exist, include top 3 anyway to let LLM decide
        if not combined and documents[0]:
            for i in range(min(3, len(documents[0]))):
                combined.append((documents[0][i], metadatas[0][i], distances[0][i]))

        combined.sort(key=lambda x: x[2])

        if not combined:
            return {
                "documents": [[]],
                "metadatas": [[]],
                "distances": [[]]
            }

        return {
            "documents": [[item[0] for item in combined]],
            "metadatas": [[item[1] for item in combined]],
            "distances": [[item[2] for item in combined]]
        }

    @staticmethod
    def remove_document(
        document_id: int
    ):
        delete_document(
            document_id
        )