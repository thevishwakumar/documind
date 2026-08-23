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

# Create test database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test_rbac.db"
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
    # Create companies
    company1 = Company(id=1, name="Company 1", domain="comp1.com")
    company2 = Company(id=2, name="Company 2", domain="comp2.com")
    db.add(company1)
    db.add(company2)
    db.commit()

    # Create users
    super_admin = User(id=1, name="Super Admin", email="super@test.com", password="hash", role=Role.SUPER_ADMIN.value)
    comp1_admin = User(id=2, name="Comp1 Admin", email="admin1@test.com", password="hash", role=Role.COMPANY_ADMIN.value, company_id=1)
    comp1_emp = User(id=3, name="Comp1 Emp", email="emp1@test.com", password="hash", role=Role.EMPLOYEE.value, company_id=1)
    comp2_admin = User(id=4, name="Comp2 Admin", email="admin2@test.com", password="hash", role=Role.COMPANY_ADMIN.value, company_id=2)
    normal_user = User(id=5, name="Normal User", email="normal@test.com", password="hash", role=Role.NORMAL_USER.value)
    
    db.add_all([super_admin, comp1_admin, comp1_emp, comp2_admin, normal_user])
    db.commit()

    # Create documents
    doc_comp1 = Document(id=1, filename="comp1.txt", file_type=".txt", file_path="/fake", extracted_text="test", user_id=2, company_id=1)
    doc_comp2 = Document(id=2, filename="comp2.txt", file_type=".txt", file_path="/fake", extracted_text="test", user_id=4, company_id=2)
    doc_normal = Document(id=3, filename="normal.txt", file_type=".txt", file_path="/fake", extracted_text="test", user_id=5, company_id=None)

    db.add_all([doc_comp1, doc_comp2, doc_normal])
    db.commit()
    db.close()

def get_token(user_id: int):
    return create_access_token(data={"sub": str(user_id)})

def test_rbac():
    # Setup
    setup_test_data()

    print("Running RBAC Security Tests...")

    # Test 1: Employee trying to access analytics (SUPER_ADMIN only)
    token_emp1 = get_token(3)
    response = client.get("/analytics", headers={"Authorization": f"Bearer {token_emp1}"})
    assert response.status_code == 403
    print("✓ Employee cannot access super-admin APIs")

    # Test 2: Normal user trying to delete company document
    token_normal = get_token(5)
    response = client.delete("/documents/1", headers={"Authorization": f"Bearer {token_normal}"})
    assert response.status_code == 403
    print("✓ Normal user cannot access company documents (delete)")

    # Test 3: Normal user can get only their own documents
    response = client.get("/documents/", headers={"Authorization": f"Bearer {token_normal}"})
    assert response.status_code == 200
    docs = response.json()["data"]
    assert len(docs) == 1
    assert docs[0]["id"] == 3
    print("✓ Normal user can access own documents only")

    # Test 4: Company admin 1 trying to delete company 2 document
    token_comp1_admin = get_token(2)
    response = client.delete("/documents/2", headers={"Authorization": f"Bearer {token_comp1_admin}"})
    assert response.status_code == 403
    print("✓ Company admin cannot access another company's document")

    # Test 5: Super admin can access analytics
    token_super = get_token(1)
    response = client.get("/analytics", headers={"Authorization": f"Bearer {token_super}"})
    assert response.status_code == 200
    print("✓ Super admin can access super-admin APIs")

    # Cleanup
    os.remove("test_rbac.db")
    print("All RBAC Security Tests Passed!")

if __name__ == "__main__":
    test_rbac()
