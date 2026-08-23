import os
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.core.database import get_db, Base
from app.models.user import User
from app.models.company import Company
from app.core.security import create_access_token
from app.enums.role import Role

SQLALCHEMY_DATABASE_URL = "sqlite:///./test_dashboard.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)

def setup_test_data():
    db = TestingSessionLocal()
    
    comp = Company(id=1, name="Test Company", location="Location", status="ACTIVE")
    
    company_admin = User(id=1, name="Comp Admin", email="admin@test.com", password="hash", role=Role.COMPANY_ADMIN.value, company_id=1)
    normal_user = User(id=2, name="Normal User", email="normal@test.com", password="hash", role=Role.NORMAL_USER.value)
    
    db.add_all([comp, company_admin, normal_user])
    db.commit()
    db.close()

def get_token(user_id: int):
    return create_access_token(data={"sub": str(user_id)})

def test_company_admin_dashboard():
    setup_test_data()
    print("Running Company Admin Dashboard Tests...")

    token_comp_admin = get_token(1)
    token_normal = get_token(2)

    # 1. NORMAL_USER cannot access company admin dashboard
    res = client.get("/company-admin/dashboard", headers={"Authorization": f"Bearer {token_normal}"})
    assert res.status_code == 403
    print("[PASS] NORMAL_USER cannot access company admin dashboard")

    # 2. COMPANY_ADMIN can access company admin dashboard
    res = client.get("/company-admin/dashboard", headers={"Authorization": f"Bearer {token_comp_admin}"})
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["total_users"] == 1 # Excludes NORMAL_USER according to service logic
    assert data["total_documents"] == 0
    print("[PASS] COMPANY_ADMIN can access dashboard successfully")

    os.remove("test_dashboard.db")
    print("All Dashboard Tests Passed!")

if __name__ == "__main__":
    test_company_admin_dashboard()
