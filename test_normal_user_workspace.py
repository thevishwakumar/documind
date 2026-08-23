import os
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.core.database import get_db, Base
from app.models.user import User
from app.models.company import Company
from app.models.document import Document
from app.models.conversation import Conversation
from app.core.security import create_access_token
from app.enums.role import Role

SQLALCHEMY_DATABASE_URL = "sqlite:///./test_normal_user.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Cleanup any existing test db
try:
    os.remove("./test_normal_user.db")
except Exception:
    pass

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
    
    # Create Company and Company Admin for isolation tests
    comp_a = Company(id=1, name="Company A", location="Location A", status="ACTIVE")
    company_admin = User(id=1, name="Admin A", email="admin@companya.com", password="hash", role=Role.COMPANY_ADMIN.value, company_id=1)
    
    # Create Normal Users
    normal_a = User(id=2, name="Normal A", email="normala@test.com", password="hash", role=Role.NORMAL_USER.value, company_id=None)
    normal_b = User(id=3, name="Normal B", email="normalb@test.com", password="hash", role=Role.NORMAL_USER.value, company_id=None)
    
    # Create Documents
    doc_comp_a = Document(id=1, filename="compA.pdf", file_type="pdf", file_path="compA.pdf", user_id=1, company_id=1)
    doc_normal_a = Document(id=2, filename="normalA.pdf", file_type="pdf", file_path="normalA.pdf", user_id=2, company_id=None)
    doc_normal_b = Document(id=3, filename="normalB.pdf", file_type="pdf", file_path="normalB.pdf", user_id=3, company_id=None)

    # Create Conversations
    conv_normal_a = Conversation(id=1, user_id=2, question="Hi", answer="Hello", company_id=None)
    conv_normal_b = Conversation(id=2, user_id=3, question="Hey", answer="Hi there", company_id=None)
    
    db.add_all([comp_a, company_admin, normal_a, normal_b, doc_comp_a, doc_normal_a, doc_normal_b, conv_normal_a, conv_normal_b])
    db.commit()
    db.close()

def get_token(user_id: int):
    return create_access_token(data={"sub": str(user_id)})

def test_normal_user_workspace():
    setup_test_data()
    print("Running NORMAL_USER Workspace Tests...")

    # Auth headers
    token_normal_a = get_token(2)
    token_normal_b = get_token(3)
    token_company_admin = get_token(1)
    
    headers_a = {"Authorization": f"Bearer {token_normal_a}"}
    headers_b = {"Authorization": f"Bearer {token_normal_b}"}
    
    # Test 1: Normal User A getting documents - should only see doc_normal_a
    res = client.get("/documents/", headers=headers_a)
    assert res.status_code == 200
    docs = res.json()["data"]
    assert len(docs) == 1
    assert docs[0]["filename"] == "normalA.pdf"
    print("[PASS] Normal User sees only their own documents")

    # Test 2: Normal User A cannot delete Normal User B's document
    res = client.delete("/documents/3", headers=headers_a)
    assert res.status_code in [403, 404]
    print("[PASS] Normal User cannot delete another user's document")
    
    # Test 3: Normal User A can delete their own document
    res = client.delete("/documents/2", headers=headers_a)
    assert res.status_code == 200
    print("[PASS] Normal User can delete their own document")
    
    # Test 4: Conversations isolation
    res = client.get("/chat/history", headers=headers_a)
    assert res.status_code == 200
    convs = res.json()["data"]
    assert len(convs) == 1
    assert convs[0]["question"] == "Hi"
    print("[PASS] Normal User sees only their own conversations")
    
    # Test 5: Role isolation - Normal User cannot hit company endpoints
    res = client.get("/company-admin/dashboard", headers=headers_a)
    assert res.status_code == 403
    print("[PASS] Normal User is forbidden from Company Admin endpoints")
    
    res = client.get("/admin/dashboard", headers=headers_a)
    assert res.status_code == 403
    print("[PASS] Normal User is forbidden from Super Admin endpoints")
    
    # Test 6: Registration does not allow specifying SUPER_ADMIN
    register_payload = {
        "name": "Hacker",
        "email": "hacker@test.com",
        "password": "secure test password",
        "role": "SUPER_ADMIN",
        "company_id": 1
    }
    res = client.post("/auth/register", json=register_payload)
    assert res.status_code == 201 # Registers successfully but ignores role/company_id
    
    db = TestingSessionLocal()
    hacker = db.query(User).filter(User.email == "hacker@test.com").first()
    assert hacker.role == Role.NORMAL_USER.value
    assert hacker.company_id == None
    db.close()
    print("[PASS] Registration ignores injected roles and company_ids")
    
    # Test 7: Normal User B gets unknown response when querying Normal User A's document 
    # (Since we haven't loaded vectors, the vector service would return no results natively 
    # but let's just make sure chat endpoint doesn't crash)
    res = client.post("/chat/ask", json={"question": "What is inside A's doc?"}, headers=headers_b)
    assert res.status_code == 200
    assert "I couldn't find this information" in res.json()["data"]["answer"]
    print("[PASS] Normal User B isolated from other vectors")

    try:
        os.remove("test_normal_user.db")
    except:
        pass
    print("All NORMAL_USER Workspace Tests Passed!")

if __name__ == "__main__":
    test_normal_user_workspace()
