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

SQLALCHEMY_DATABASE_URL = "sqlite:///./test_company.db"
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
    comp1_admin = User(id=2, name="Comp1 Admin", email="admin1@test.com", password="hash", role=Role.COMPANY_ADMIN.value, company_id=1)
    comp1_emp = User(id=3, name="Comp1 Emp", email="emp1@test.com", password="hash", role=Role.EMPLOYEE.value, company_id=1)
    normal_user = User(id=4, name="Normal User", email="normal@test.com", password="hash", role=Role.NORMAL_USER.value)
    
    db.add_all([super_admin, comp1_admin, comp1_emp, normal_user])
    db.commit()
    db.close()

def get_token(user_id: int):
    return create_access_token(data={"sub": str(user_id)})

def test_company_creation():
    setup_test_data()
    print("Running Company Creation Tests...")

    token_super = get_token(1)
    token_comp_admin = get_token(2)
    token_emp = get_token(3)
    token_normal = get_token(4)

    payload = {
        "name": "Demo Technologies",
        "location": "Chennai, Tamil Nadu, India",
        "description": "Demo company for DocuMind AI testing",
        "status": "ACTIVE"
    }

    # 1. COMPANY_ADMIN cannot create company
    res = client.post("/admin/companies", json=payload, headers={"Authorization": f"Bearer {token_comp_admin}"})
    assert res.status_code == 403
    print("✓ COMPANY_ADMIN cannot create company")

    # 2. EMPLOYEE cannot create company
    res = client.post("/admin/companies", json=payload, headers={"Authorization": f"Bearer {token_emp}"})
    assert res.status_code == 403
    print("✓ EMPLOYEE cannot create company")

    # 3. NORMAL_USER cannot create company
    res = client.post("/admin/companies", json=payload, headers={"Authorization": f"Bearer {token_normal}"})
    assert res.status_code == 403
    print("✓ NORMAL_USER cannot create company")

    # 4. Unauthenticated user cannot create company
    res = client.post("/admin/companies", json=payload)
    assert res.status_code == 401
    print("✓ Unauthenticated user cannot create company")

    # 5. SUPER_ADMIN can create company
    res = client.post("/admin/companies", json=payload, headers={"Authorization": f"Bearer {token_super}"})
    assert res.status_code == 201
    data = res.json()["data"]
    
    assert data["name"] == "Demo Technologies"
    assert data["location"] == "Chennai, Tamil Nadu, India"
    assert data["status"] == "ACTIVE"
    assert data["id"] is not None
    print("✓ SUPER_ADMIN can create company")
    
    # 6. Verify company in list
    res2 = client.get("/admin/companies", headers={"Authorization": f"Bearer {token_super}"})
    assert res2.status_code == 200
    companies = res2.json()["data"]
    assert len(companies) == 1
    assert companies[0]["name"] == "Demo Technologies"
    assert companies[0]["employee_count"] == 0 # no users assigned yet
    print("✓ Company appears in Super Admin company list with correct default counts")
    
    # 7. Invalid company data is rejected
    invalid_payload = {
        "name": "",
        "location": "",
        "status": "ACTIVE"
    }
    res3 = client.post("/admin/companies", json=invalid_payload, headers={"Authorization": f"Bearer {token_super}"})
    assert res3.status_code == 422 # Pydantic validation error
    print("✓ Invalid company data is properly rejected by validation")

    os.remove("test_company.db")
    print("All Company Tests Passed!")

if __name__ == "__main__":
    test_company_creation()
