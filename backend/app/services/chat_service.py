from sqlalchemy.orm import Session
import json

from app.core.logger import get_logger
from app.exceptions.validation_exception import ValidationException

from app.services.embedding_service import EmbeddingService
from app.services.vector_service import VectorService
from app.services.conversation_service import ConversationService
from app.services.openrouter_service import OpenRouterService


logger = get_logger(__name__)


def _normalize_query(question: str) -> str:
    """Use simple heuristic normalization for common typos before embedding.
    Falls back to the original question if expansion isn't needed.
    This improves recall for natural-language/typo queries without an extra LLM call."""
    import re
    # Basic normalization: lowercase, strip extra spaces
    q = question.strip()
    # Map common typo patterns to canonical forms
    typo_corrections = {
        r'\bskils?\b': 'skills',
        r'\bqulification\b': 'qualification',
        r'\bqualifiction\b': 'qualification',
        r'\bexperiance\b': 'experience',
        r'\bthay\b': 'they',
        r'\bwaht\b': 'what',
        r'\bhe done\b': 'he worked on',
        r'\bprojects?\s+he\s+done\b': 'projects he worked on',
    }
    for pattern, replacement in typo_corrections.items():
        q = re.sub(pattern, replacement, q, flags=re.IGNORECASE)
    return q


class ChatService:

    @staticmethod
    def ask(
        db: Session,
        current_user,
        question: str
    ):

        # Clean and validate question
        question = question.strip()

        if not question:
            logger.warning(
                "Empty question submitted. User ID: %s",
                current_user.id
            )

            raise ValidationException(
                "Question cannot be empty."
            )

        logger.info(
            "Chat question received. User ID: %s",
            current_user.id
        )

        # Normalize/correct the query before embedding for better typo resilience
        normalized_question = _normalize_query(question)
        if normalized_question != question:
            logger.info(
                "Query normalized from '%s' to '%s'",
                question, normalized_question
            )

        # Generate question embedding using normalized query
        embedding = EmbeddingService.create(
            [normalized_question]
        )

        user_role = getattr(current_user, "role", "NORMAL_USER")
        user_company_id = getattr(current_user, "company_id", None)


        # Search and filter relevant document chunks within user's tenant scope
        results = VectorService.search_documents(
            user_id=current_user.id,
            company_id=user_company_id,
            role=user_role,
            embedding=embedding[0],
            limit=10,
            max_distance=0.85
        )

        documents = results.get(
            "documents",
            [[]]
        )
        
        metadatas = results.get(
            "metadatas",
            [[]]
        )

        # No relevant chunks found after distance filtering
        if not documents or not documents[0]:

            answer = (
                "I couldn't find this information "
                "in the uploaded documents."
            )

            logger.info(
                "No relevant document chunks found. User ID: %s",
                current_user.id
            )

            # Save conversation history
            ConversationService.save(
                db=db,
                user_id=current_user.id,
                question=question,
                answer=answer,
                company_id=user_company_id
            )

            return {
                "success": True,
                "message": "No relevant information found.",
                "data": {
                    "answer": answer,
                    "sources": []
                }
            }

        logger.info(
            "Relevant document chunks retrieved. "
            "User ID: %s, Chunk count: %s",
            current_user.id,
            len(documents[0])
        )

        # Build context using top 5 most relevant chunks with structured format
        top_chunks = documents[0][:5]
        top_metadatas = metadatas[0][:5]
        
        context_blocks = []
        for chunk, meta in zip(top_chunks, top_metadatas):
            filename = meta.get("filename", "Unknown")
            page = meta.get("page", 1)
            section = meta.get("section", "General")
            block = f"DOCUMENT:\n{filename}\n\nPAGE:\n{page}\n\nSECTION:\n{section}\n\nCONTENT:\n{chunk}\n\n---"
            context_blocks.append(block)

        context = "\n\n".join(context_blocks)

        # Generate answer using OpenRouter
        answer = OpenRouterService.ask(
            question=question,
            context=context
        )

        logger.info(
            "AI answer generated successfully. User ID: %s",
            current_user.id
        )

        # Save conversation
        ConversationService.save(
            db=db,
            user_id=current_user.id,
            question=question,
            answer=answer,
            company_id=user_company_id
        )

        # Build unique deduplicated source references (Filename - Page)
        sources = []
        seen_sources = set()

        if not answer.strip().startswith("I couldn't find this information"):
            for item in top_metadatas:
                filename = item.get("filename")
                page = item.get("page", 1)
                source_key = (filename, page)

                if source_key not in seen_sources:
                    seen_sources.add(source_key)
                    sources.append({
                        "filename": filename,
                        "page": page
                    })

        logger.info(
            "Chat request completed successfully. "
            "User ID: %s, Source count: %s",
            current_user.id,
            len(sources)
        )

        return {
            "success": True,
            "message": "Answer generated successfully.",
            "data": {
                "answer": answer,
                "sources": sources
            }
        }

    @staticmethod
    def history(
        db: Session,
        current_user
    ):

        history = ConversationService.history(
            db=db,
            user_id=current_user.id
        )

        logger.info(
            "Conversation history fetched. "
            "User ID: %s, Conversation count: %s",
            current_user.id,
            len(history)
        )

        return {
            "success": True,
            "message": "Conversation history fetched successfully.",
            "data": history
        }