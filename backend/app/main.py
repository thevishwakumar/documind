from fastapi import FastAPI

from app.api.auth import router as auth_router
from app.api.documents import router as document_router
from app.api.chat import router as chat_router
from app.api.analytics import router as analytics_router
from app.api.admin import router as admin_router
from app.api.company_admin import router as company_admin_router
from app.api.invites import router as invites_router

from app.api.normal_user import router as normal_user_router

from app.exceptions.app_exception import AppException
from app.exceptions.handlers import app_exception_handler

from app.core.logger import setup_logger, get_logger
from fastapi.middleware.cors import CORSMiddleware


# Initialize application logging
setup_logger()

logger = get_logger(__name__)


app = FastAPI(
    title="DocuMind AI",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register exception handlers
app.add_exception_handler(
    AppException,
    app_exception_handler
)


# Register routers
app.include_router(auth_router)
app.include_router(document_router)
app.include_router(chat_router)
app.include_router(analytics_router)
app.include_router(admin_router)
app.include_router(company_admin_router)
app.include_router(invites_router)
app.include_router(normal_user_router)


from app.core.database import engine, Base, SessionLocal
from app import models  # load models
from app.core.config import settings
from app.models.user import User
from app.enums.role import Role
from app.core.security import hash_password

@app.on_event("startup")
def startup_event():
    Base.metadata.create_all(bind=engine)
    
    # Bootstrap SUPER_ADMIN
    if settings.SUPER_ADMIN_EMAIL and settings.SUPER_ADMIN_PASSWORD:
        db = SessionLocal()
        try:
            admin_exists = db.query(User).filter(User.email == settings.SUPER_ADMIN_EMAIL).first()
            if not admin_exists:
                super_admin = User(
                    name="Super Admin",
                    email=settings.SUPER_ADMIN_EMAIL,
                    password=hash_password(settings.SUPER_ADMIN_PASSWORD),
                    role=Role.SUPER_ADMIN.value
                )
                db.add(super_admin)
                db.commit()
                logger.info("Bootstrap: Created SUPER_ADMIN account.")
            else:
                if admin_exists.role != Role.SUPER_ADMIN.value:
                    admin_exists.role = Role.SUPER_ADMIN.value
                    db.commit()
                    logger.info("Bootstrap: Promoted existing user to SUPER_ADMIN.")
        except Exception as e:
            logger.error(f"Failed to bootstrap super admin: {e}")
        finally:
            db.close()

    logger.info(
        "AI Knowledge Assistant API started successfully"
    )

@app.get("/")
def root():
    logger.info("Root endpoint accessed")

    return {
        "message": "AI Knowledge Assistant API Running Successfully"
    }