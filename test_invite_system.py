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

SQLALCHEMY_DATABASE_URL = "sqlite:///./test_invite.db"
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
    
    super_admin = User(id=1, name="Super Admin", email="super@test.com", password="hash", role=Role.SUPER_ADMIN.value)
    normal_user = User(id=2, name="Normal User", email="normal@test.com", password="hash", role=Role.NORMAL_USER.value)
    
    comp = Company(id=1, name="Test Company", location="Location", status="ACTIVE")
    
    db.add_all([super_admin, normal_user, comp])
    db.commit()
    db.close()

def get_token(user_id: int):
    return create_access_token(data={"sub": str(user_id)})

def test_invite_system():
    setup_test_data()
    print("Running Invite System Tests...")

    token_super = get_token(1)
    token_normal = get_token(2)

    # 1. NORMAL_USER cannot generate invite
    res = client.post("/admin/companies/1/invites", json={}, headers={"Authorization": f"Bearer {token_normal}"})
    assert res.status_code == 403
    print("[PASS] NORMAL_USER cannot generate invite")

    # 2. SUPER_ADMIN can generate invite
    res = client.post("/admin/companies/1/invites", json={"usage_limit": 1}, headers={"Authorization": f"Bearer {token_super}"})
    assert res.status_code == 201
    invite_code = res.json()["data"]["code"]
    assert invite_code is not None
    print("[PASS] SUPER_ADMIN can generate invite")

    # 3. New user registers with valid invite code
    register_payload = {
        "name": "New Admin",
        "email": "newadmin@test.com",
        "password": "Password@123",
        "invite_code": invite_code
    }
    res = client.post("/auth/register", json=register_payload)
    assert res.status_code == 201
    print("[PASS] User registers with valid invite code")
    
    # Verify the user became COMPANY_ADMIN of company 1
    db = TestingSessionLocal()
    new_user = db.query(User).filter(User.email == "newadmin@test.com").first()
    assert new_user.role == Role.COMPANY_ADMIN.value
    assert new_user.company_id == 1
    db.close()
    print("[PASS] User assigned COMPANY_ADMIN and mapped to correct company")

    # 4. Invite code usage limit reached (was 1, now used 1 time)
    register_payload2 = {
        "name": "Another Admin",
        "email": "another@test.com",
        "password": "Password@123",
        "invite_code": invite_code
    }
    res = client.post("/auth/register", json=register_payload2)
    assert res.status_code == 422
    assert "usage limit reached" in res.json()["message"].lower() or "inactive" in res.json()["message"].lower()
    print("[PASS] Exhausted invite code is rejected")

    os.remove("test_invite.db")
    print("All Invite System Tests Passed!")

if __name__ == "__main__":
    test_invite_system()
