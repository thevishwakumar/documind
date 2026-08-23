import os
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from backend.app.main import app
from backend.app.core.database import get_db, Base
from backend.app.models.user import User
from backend.app.models.company import Company
from backend.app.models.document import Document
from backend.app.core.security import create_access_token
from backend.app.enums.role import Role
from backend.app.core.security import hash_password

SQLALCHEMY_DATABASE_URL = "sqlite:///./test_super_admin.db"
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
    
    company1 = Company(id=1, name="Company 1", domain="comp1.com")
    db.add(company1)
    db.commit()

    super_admin = User(id=1, name="Super Admin", email="super@test.com", password="hash", role=Role.SUPER_ADMIN.value)
    comp1_admin = User(id=2, name="Comp1 Admin", email="admin1@test.com", password="hash", role=Role.COMPANY_ADMIN.value, company_id=1)
    comp1_emp = User(id=3, name="Comp1 Emp", email="emp1@test.com", password="hash", role=Role.EMPLOYEE.value, company_id=1)
    normal_user = User(id=4, name="Normal User", email="normal@test.com", password="hash", role=Role.NORMAL_USER.value)
    
    db.add_all([super_admin, comp1_admin, comp1_emp, normal_user])
    db.commit()
    db.close()

def get_token(user_id: int):
    return create_access_token(data={"sub": str(user_id)})

def test_super_admin():
    setup_test_data()
    print("Running Super Admin Tests...")

    token_super = get_token(1)
    token_comp_admin = get_token(2)
    token_emp = get_token(3)
    token_normal = get_token(4)

    # 1. SUPER_ADMIN can access admin APIs
    res = client.get("/admin/dashboard", headers={"Authorization": f"Bearer {token_super}"})
    assert res.status_code == 200
    print("✓ SUPER_ADMIN can access /admin/dashboard")

    # 2. Check dashboard stats
    data = res.json()["data"]
    assert data["total_companies"] == 1
    assert data["total_users"] == 4
    assert data["company_employees"] == 1
    print("✓ Dashboard statistics come from the real database")

    # 3. COMPANY_ADMIN cannot access admin APIs
    res = client.get("/admin/dashboard", headers={"Authorization": f"Bearer {token_comp_admin}"})
    assert res.status_code == 403
    print("✓ COMPANY_ADMIN cannot access admin APIs")

    # 4. EMPLOYEE cannot access admin APIs
    res = client.get("/admin/dashboard", headers={"Authorization": f"Bearer {token_emp}"})
    assert res.status_code == 403
    print("✓ EMPLOYEE cannot access admin APIs")

    # 5. NORMAL_USER cannot access admin APIs
    res = client.get("/admin/dashboard", headers={"Authorization": f"Bearer {token_normal}"})
    assert res.status_code == 403
    print("✓ NORMAL_USER cannot access admin APIs")

    # 6. Unauthenticated users cannot access admin APIs
    res = client.get("/admin/dashboard")
    assert res.status_code == 401
    print("✓ Unauthenticated users cannot access admin APIs")
    
    # 7. POST /register with role=SUPER_ADMIN does not create Super Admin
    res = client.post("/auth/register", json={
        "name": "Hacker",
        "email": "hacker@test.com",
        "password": "password",
        "role": "SUPER_ADMIN"
    })
    assert res.status_code == 200 # Registration is successful, but role should be NORMAL_USER
    
    db = TestingSessionLocal()
    hacker_user = db.query(User).filter(User.email == "hacker@test.com").first()
    assert hacker_user.role == Role.NORMAL_USER.value
    db.close()
    print("✓ POST /register with malicious role payload does NOT create SUPER_ADMIN")

    os.remove("test_super_admin.db")
    print("All Super Admin Tests Passed!")

if __name__ == "__main__":
    test_super_admin()
