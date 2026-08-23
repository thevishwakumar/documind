import requests
import json
import time

BASE_URL = "http://127.0.0.1:8000"

def print_result(name, success, details=""):
    status = "[PASS]" if success else "[FAIL]"
    print(f"{status} | {name}")
    if not success and details:
        print(f"       Details: {details}")

def run_tests():
    print("==================================================")
    print("NORMAL USER SECURITY & ISOLATION TESTS")
    print("==================================================")
    
    # 1. Register Normal User A
    print("\n--- Setup Users ---")
    user_a = {
        "name": "Normal User A",
        "email": "normal_a@example.com",
        "password": "password123",
        "confirm_password": "password123"
    }
    res_a = requests.post(f"{BASE_URL}/auth/register", json=user_a)
    print("res_a:", res_a.text)
    print_result("Register Normal User A", res_a.status_code in [201, 409])
    
    # Login Normal User A
    login_a = requests.post(f"{BASE_URL}/auth/login", json={"email": user_a["email"], "password": user_a["password"]})
    token_a = login_a.json()["data"]["access_token"]
    headers_a = {"Authorization": f"Bearer {token_a}"}
    
    # 2. Register Normal User B
    user_b = {
        "name": "Normal User B",
        "email": "normal_b@example.com",
        "password": "password123",
        "confirm_password": "password123"
    }
    res_b = requests.post(f"{BASE_URL}/auth/register", json=user_b)
    print_result("Register Normal User B", res_b.status_code in [201, 409])
    
    login_b = requests.post(f"{BASE_URL}/auth/login", json={"email": user_b["email"], "password": user_b["password"]})
    token_b = login_b.json()["data"]["access_token"]
    headers_b = {"Authorization": f"Bearer {token_b}"}
    
    # Check Profile A
    prof_a = requests.get(f"{BASE_URL}/auth/me", headers=headers_a)
    user_a_id = prof_a.json()["data"]["id"]
    print_result("Verify User A Role is NORMAL_USER", prof_a.json()["data"]["role"] == "NORMAL_USER")
    print_result("Verify User A Company ID is None", prof_a.json()["data"]["company_id"] is None)
    
    prof_b = requests.get(f"{BASE_URL}/auth/me", headers=headers_b)
    user_b_id = prof_b.json()["data"]["id"]
    
    print("\n--- Testing Security Boundaries ---")
    # Test 1: User A accesses Super Admin API
    res_admin = requests.get(f"{BASE_URL}/analytics/", headers=headers_a)
    print_result("User A tries Super Admin API (Expect 403)", res_admin.status_code == 403, res_admin.text)
    
    # Test 2: User A accesses Company Admin API
    res_c_admin = requests.get(f"{BASE_URL}/company-admin/dashboard", headers=headers_a)
    print_result("User A tries Company Admin API (Expect 403)", res_c_admin.status_code == 403, res_c_admin.text)
    
    # Test 3: User A accesses Personal Dashboard
    res_dash = requests.get(f"{BASE_URL}/normal-user/dashboard", headers=headers_a)
    print_result("User A accesses Personal Dashboard (Expect 200)", res_dash.status_code == 200, res_dash.text)
    
    print("\n--- Testing Document Upload & Isolation ---")
    # Create temp files
    with open("doc_a.txt", "w") as f:
        f.write("User A secret is APPLE.")
    with open("doc_b.txt", "w") as f:
        f.write("User B secret is BANANA.")
        
    # User A uploads doc A
    with open("doc_a.txt", "rb") as f:
        res_upload_a = requests.post(f"{BASE_URL}/documents/upload", headers=headers_a, files={"file": ("doc_a.txt", f, "text/plain")})
    print_result("User A uploads doc_a.txt", res_upload_a.status_code == 201)
    doc_a_id = res_upload_a.json()["data"]["document_id"]
    
    # User B uploads doc B
    with open("doc_b.txt", "rb") as f:
        res_upload_b = requests.post(f"{BASE_URL}/documents/upload", headers=headers_b, files={"file": ("doc_b.txt", f, "text/plain")})
    print_result("User B uploads doc_b.txt", res_upload_b.status_code == 201)
    doc_b_id = res_upload_b.json()["data"]["document_id"]
    
    # Sleep to allow async indexing if any (though currently it's synchronous)
    time.sleep(1)
    
    # Document Visibility
    docs_a = requests.get(f"{BASE_URL}/documents/", headers=headers_a).json()["data"]
    print_result("User A only sees doc_a.txt", len(docs_a) == 1 and docs_a[0]["id"] == doc_a_id)
    
    print("\n--- Testing RAG Isolation ---")
    # Ask Question A
    res_chat_a = requests.post(f"{BASE_URL}/chat/ask", headers=headers_a, json={"question": "What is the secret?"})
    answer_a = res_chat_a.json()["data"]["answer"]
    print_result("User A retrieves APPLE", "APPLE" in answer_a and "BANANA" not in answer_a)
    
    # Ask Question B
    res_chat_b = requests.post(f"{BASE_URL}/chat/ask", headers=headers_b, json={"question": "What is the secret?"})
    answer_b = res_chat_b.json()["data"]["answer"]
    print_result("User B retrieves BANANA", "BANANA" in answer_b and "APPLE" not in answer_b)
    
    # User A asks about User B's document
    res_chat_a2 = requests.post(f"{BASE_URL}/chat/ask", headers=headers_a, json={"question": "Is the secret BANANA?"})
    answer_a2 = res_chat_a2.json()["data"]["answer"]
    print_result("User A cannot access BANANA", "I couldn't find this information" in answer_a2, answer_a2)
    
    print("\n--- Testing Deletion Boundaries ---")
    # User A tries to delete User B's document
    res_del_fail = requests.delete(f"{BASE_URL}/documents/{doc_b_id}", headers=headers_a)
    print_result("User A trying to delete User B doc (Expect 403)", res_del_fail.status_code == 403, res_del_fail.text)
    
    # User A deletes their own document
    res_del_succ = requests.delete(f"{BASE_URL}/documents/{doc_a_id}", headers=headers_a)
    print_result("User A deletes own doc (Expect 200)", res_del_succ.status_code == 200)
    
    print("\n--- DONE ---")

if __name__ == "__main__":
    run_tests()
