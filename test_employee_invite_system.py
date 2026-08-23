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

import os
SQLALCHEMY_DATABASE_URL = "sqlite:///./test_emp_invite.db"
# Ensure a fresh database for each test run
if os.path.exists("test_emp_invite.db"):
    os.remove("test_emp_invite.db")
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
# Drop all tables if they exist, then recreate fresh schema
Base.metadata.drop_all(bind=engine)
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
    
    super_admin = User(id=1, name="Super Admin", email="super@test.com", password="hash", role=Role.SUPER_ADMIN.value)
    company_admin = User(id=2, name="Comp Admin", email="admin@test.com", password="hash", role=Role.COMPANY_ADMIN.value, company_id=1)
    employee = User(id=3, name="Employee", email="emp@test.com", password="hash", role=Role.EMPLOYEE.value, company_id=1)
    normal = User(id=4, name="Normal User", email="normal@test.com", password="hash", role=Role.NORMAL_USER.value)
    
    db.add_all([comp, super_admin, company_admin, employee, normal])
    db.commit()
    db.close()

def get_token(user_id: int):
    return create_access_token(data={"sub": str(user_id)})

def test_employee_invite_system():
    setup_test_data()
    print("Running Employee Invite System Tests...")

    token_super = get_token(1)
    token_comp_admin = get_token(2)
    token_emp = get_token(3)
    token_normal = get_token(4)

    # 1. Non-Company Admin cannot generate employee invites (e.g. NORMAL_USER or EMPLOYEE)
    res = client.post("/company-admin/invites", json={"usage_limit": 1}, headers={"Authorization": f"Bearer {token_emp}"})
    assert res.status_code == 403
    print("[PASS] EMPLOYEE cannot generate employee invites")

    res = client.post("/company-admin/invites", json={"usage_limit": 1}, headers={"Authorization": f"Bearer {token_normal}"})
    assert res.status_code == 403
    print("[PASS] NORMAL_USER cannot generate employee invites")

    # 2. COMPANY_ADMIN can generate employee invite
    res = client.post("/company-admin/invites", json={"usage_limit": 1}, headers={"Authorization": f"Bearer {token_comp_admin}"})
    assert res.status_code == 201
    invite_code = res.json()["data"]["code"]
    assert invite_code.startswith("EMP-")
    print(f"[PASS] COMPANY_ADMIN generated employee invite: {invite_code}")

    # 3. New user registers with employee invite code
    register_payload = {
        "name": "New Employee",
        "email": "newemp@test.com",
        "password": "Password@123",
        "invite_code": invite_code
    }
    res = client.post("/auth/register", json=register_payload)
    assert res.status_code == 201
    print("[PASS] User registered successfully with employee invite code")
    
    # Verify the user became EMPLOYEE of company 1
    db = TestingSessionLocal()
    new_user = db.query(User).filter(User.email == "newemp@test.com").first()
    assert new_user.role == Role.EMPLOYEE.value
    assert new_user.company_id == 1
    db.close()
    print("[PASS] User correctly assigned EMPLOYEE role and mapped to company")

    try:
        os.remove("test_emp_invite.db")
    except:
        pass
    print("All Employee Invite System Tests Passed!")

if __name__ == "__main__":
    test_employee_invite_system()
