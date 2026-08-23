import os
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.core.database import get_db, Base
from app.models.user import User
from app.models.company import Company
from app.models.invite_code import InviteCode
from app.core.security import create_access_token
from app.enums.role import Role
import secrets

SQLALCHEMY_DATABASE_URL = "sqlite:///./test_emp_reg.db"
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
    
    comp = Company(id=1, name="Demo Technologies", location="Chennai, Tamil Nadu, India", status="ACTIVE")
    company_admin = User(id=1, name="Admin", email="admin@demo.com", password="hash", role=Role.COMPANY_ADMIN.value, company_id=1)
    
    invite_code = "EMP-TEST-CODE"
    invite = InviteCode(
        company_id=1,
        created_by_user_id=1,
        code=invite_code,
        role=Role.EMPLOYEE.value,
        usage_limit=1
    )
    
    db.add_all([comp, company_admin, invite])
    db.commit()
    db.close()
    return invite_code

def get_token(user_id: int):
    return create_access_token(data={"sub": str(user_id)})

def test_employee_registration():
    invite_code = setup_test_data()
    print("Running Employee Registration Flow Tests...")

    # 1. Fetch Invite info securely
    res = client.get(f"/invites/{invite_code}")
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["role"] == "EMPLOYEE"
    assert data["company_name"] == "Demo Technologies"
    assert data["company_location"] == "Chennai, Tamil Nadu, India"
    print("[PASS] Fetch invite securely returns correct details")
    
    # 2. Register Employee
    register_payload = {
        "name": "Test Employee",
        "email": "employee-test@example.com",
        "password": "secure test password",
        "invite_code": invite_code
    }
    res = client.post("/auth/register", json=register_payload)
    assert res.status_code == 201
    print("[PASS] User registered successfully")
    
    # Verify the user became EMPLOYEE
    db = TestingSessionLocal()
    new_user = db.query(User).filter(User.email == "employee-test@example.com").first()
    assert new_user.role == Role.EMPLOYEE.value
    assert new_user.company_id == 1
    
    # Verify the invite became USED
    invite = db.query(InviteCode).filter(InviteCode.code == invite_code).first()
    assert invite.times_used == 1
    assert invite.is_active == False
    db.close()
    print("[PASS] Automatic role assignment, company assignment, and invite consumption passed")

    # 3. Employee cannot upload documents
    token_emp = get_token(new_user.id)
    # create dummy file for upload
    with open("dummy.txt", "w") as f:
        f.write("test content")
    with open("dummy.txt", "rb") as f:
        res = client.post("/documents/", files={"file": ("dummy.txt", f, "text/plain")}, headers={"Authorization": f"Bearer {token_emp}"})
        assert res.status_code == 403
    os.remove("dummy.txt")
    print("[PASS] EMPLOYEE cannot upload documents")

    try:
        os.remove("test_emp_reg.db")
    except:
        pass
    print("All Employee Registration Flow Tests Passed!")

if __name__ == "__main__":
    test_employee_registration()
