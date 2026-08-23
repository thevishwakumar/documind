import os

from fastapi import UploadFile
from sqlalchemy.orm import Session

from app.core.logger import get_logger

from app.exceptions.validation_exception import ValidationException
from app.exceptions.not_found_exception import NotFoundException
from app.exceptions.forbidden_exception import ForbiddenException

from app.models.document import Document
from app.repositories.document_repository import DocumentRepository
from app.enums.role import Role

from app.utils.file_validator import validate_file

from app.services.vector_service import VectorService
from app.services.file_storage_service import FileStorageService
from app.services.text_extraction_service import TextExtractionService
from app.services.chunk_service import ChunkService
from app.services.embedding_service import EmbeddingService


logger = get_logger(__name__)


class DocumentService:

    @staticmethod
    def upload(
        db: Session,
        current_user,
        file: UploadFile
    ):

        logger.info(
            "Document upload started. User ID: %s, Filename: %s",
            current_user.id,
            file.filename
        )

        # Enforce Role Authorization for Multi-Tenant
        if current_user.role == Role.EMPLOYEE.value:
            raise ForbiddenException("Employees are not authorized to upload company documents.")

        # Validate file type
        extension = validate_file(
            file.filename
        )

        # Save file
        file_path = FileStorageService.save(
            file=file,
            extension=extension
        )

        # Extract text (now returns list of dicts)
        extracted_pages = TextExtractionService.extract(
            file_path=file_path,
            extension=extension
        )

        if not extracted_pages:

            if os.path.exists(file_path):
                os.remove(file_path)

            logger.warning(
                "Uploaded document contains no readable text. "
                "User ID: %s, Filename: %s",
                current_user.id,
                file.filename
            )

            raise ValidationException(
                "Document contains no readable text."
            )

        # Join text for postgresql storage
        extracted_text_flat = "\n\n".join(p["text"] for p in extracted_pages)

        # Chunk text (accepts list of dicts)
        chunks = ChunkService.create(
            extracted_pages
        )

        logger.info(
            "Document chunking completed. "
            "User ID: %s, Chunks: %s",
            current_user.id,
            len(chunks)
        )

        # Generate embeddings (pass list of strings for embedding)
        chunk_texts = [c["text"] for c in chunks]
        embeddings = EmbeddingService.create(
            chunk_texts
        )

        # Save document metadata in database
        document = Document(
            filename=file.filename,
            file_type=extension,
            file_path=file_path,
            extracted_text=extracted_text_flat,
            user_id=current_user.id,
            company_id=getattr(current_user, "company_id", None)
        )

        document = DocumentRepository.create(
            db,
            document
        )

        # Store chunks and embeddings in ChromaDB
        VectorService.index_document(
            user_id=current_user.id,
            document_id=document.id,
            filename=document.filename,
            chunks=chunks,
            embeddings=embeddings,
            company_id=getattr(current_user, "company_id", None)
        )

        logger.info(
            "Document uploaded and indexed successfully. "
            "User ID: %s, Document ID: %s",
            current_user.id,
            document.id
        )

        return {
            "success": True,
            "message": "Document uploaded successfully.",
            "data": {
                "document_id": document.id,
                "filename": document.filename
            }
        }

    @staticmethod
    def get_documents(
        db: Session,
        current_user
    ):

        if current_user.role in [Role.COMPANY_ADMIN.value, Role.EMPLOYEE.value]:
            documents = DocumentRepository.get_all_by_company(
                db,
                current_user.company_id
            )
        else:
            documents = DocumentRepository.get_all_by_user(
                db,
                current_user.id
            )

        document_list = [
            {
                "id": document.id,
                "filename": document.filename,
                "file_type": document.file_type,
                "created_at": document.created_at
            }
            for document in documents
        ]

        logger.info(
            "Documents fetched successfully. "
            "User ID: %s, Document count: %s",
            current_user.id,
            len(document_list)
        )

        return {
            "success": True,
            "message": "Documents fetched successfully.",
            "data": document_list
        }

    @staticmethod
    def delete_document(
        db: Session,
        current_user,
        document_id: int
    ):

        document = DocumentRepository.get_by_id(
            db,
            document_id
        )

        if not document:
            logger.warning(
                "Document deletion failed: document not found. "
                "User ID: %s, Document ID: %s",
                current_user.id,
                document_id
            )

            raise NotFoundException(
                "Document not found."
            )

        # Access check
        has_access = False
        if current_user.role == Role.SUPER_ADMIN.value:
            has_access = True
        elif current_user.role == Role.COMPANY_ADMIN.value and document.company_id == current_user.company_id:
            has_access = True
        elif current_user.role == Role.NORMAL_USER.value and document.user_id == current_user.id:
            has_access = True
        
        # Note: EMPLOYEES are explicitly excluded from deleting documents.

        if not has_access:
            logger.warning(
                "Unauthorized document deletion attempt. "
                "User ID: %s, Document ID: %s",
                current_user.id,
                document_id
            )

            raise ForbiddenException(
                "You do not have permission to delete this document."
            )

        # Delete physical file
        if os.path.exists(document.file_path):
            os.remove(document.file_path)

        # Delete embeddings from ChromaDB
        VectorService.remove_document(
            document.id
        )

        # Delete record from PostgreSQL
        DocumentRepository.delete(
            db,
            document
        )

        logger.info(
            "Document deleted successfully. "
            "User ID: %s, Document ID: %s",
            current_user.id,
            document_id
        )

        return {
            "success": True,
            "message": "Document deleted successfully.",
            "data": None
        }