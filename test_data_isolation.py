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
    print("COMPLETE DATA ISOLATION TESTS")
    print("==================================================")

    # 1. Setup Data
    print("\n--- Setup Companies & Users ---")
    
    # Create Super Admin session to create companies
    super_admin_cred = {"email": "admin@documind.ai", "password": "supersecretadmin"}
    sa_res = requests.post(f"{BASE_URL}/auth/login", json=super_admin_cred)
    if sa_res.status_code != 200:
        print("Failed to login Super Admin. Cannot proceed with isolation tests.")
        return
    sa_token = sa_res.json()["data"]["access_token"]
    headers_sa = {"Authorization": f"Bearer {sa_token}"}

    # Create Company A and B
    comp_a = requests.post(f"{BASE_URL}/admin/companies", headers=headers_sa, json={"name": "Company A", "domain": "compa.com", "location": "NY", "description": "", "status": "ACTIVE"}).json()["data"]
    comp_b = requests.post(f"{BASE_URL}/admin/companies", headers=headers_sa, json={"name": "Company B", "domain": "compb.com", "location": "LA", "description": "", "status": "ACTIVE"}).json()["data"]
    
    print_result("Created Company A & B", comp_a is not None and comp_b is not None)

    # Register Admin A via invite
    inv_a_res = requests.post(f"{BASE_URL}/admin/companies/{comp_a['id']}/invites", headers=headers_sa, json={"role": "COMPANY_ADMIN", "usage_limit": 1, "expires_in_days": 1})
    print("Invite A Response:", inv_a_res.text)
    inv_a_code = inv_a_res.json()["data"]["code"]
    
    admin_a_data = {"name": "Admin A", "email": "admina@compa.com", "password": "password123", "confirm_password": "password123", "invite_code": inv_a_code}
    reg_a = requests.post(f"{BASE_URL}/auth/register", json=admin_a_data)
    print("Reg Admin A:", reg_a.text)
    token_admin_a = requests.post(f"{BASE_URL}/auth/login", json={"email": admin_a_data["email"], "password": "password123"}).json()["data"]["access_token"]
    headers_admin_a = {"Authorization": f"Bearer {token_admin_a}"}

    # Register Employee A via Admin A invite
    inv_emp_a_res = requests.post(f"{BASE_URL}/company-admin/invites", headers=headers_admin_a, json={"role": "EMPLOYEE", "usage_limit": 1, "expires_in_days": 1})
    inv_emp_a_code = inv_emp_a_res.json()["data"]["code"]
    
    emp_a_data = {"name": "Emp A", "email": "empa@compa.com", "password": "password123", "confirm_password": "password123", "invite_code": inv_emp_a_code}
    requests.post(f"{BASE_URL}/auth/register", json=emp_a_data)
    token_emp_a = requests.post(f"{BASE_URL}/auth/login", json={"email": emp_a_data["email"], "password": "password123"}).json()["data"]["access_token"]
    headers_emp_a = {"Authorization": f"Bearer {token_emp_a}"}

    # Register Admin B via invite
    inv_b_res = requests.post(f"{BASE_URL}/admin/companies/{comp_b['id']}/invites", headers=headers_sa, json={"role": "COMPANY_ADMIN", "usage_limit": 1, "expires_in_days": 1})
    inv_b_code = inv_b_res.json()["data"]["code"]
    
    emp_b_data = {"name": "Admin B", "email": "adminb@compb.com", "password": "password123", "confirm_password": "password123", "invite_code": inv_b_code}
    requests.post(f"{BASE_URL}/auth/register", json=emp_b_data)
    token_emp_b = requests.post(f"{BASE_URL}/auth/login", json={"email": emp_b_data["email"], "password": "password123"}).json()["data"]["access_token"]
    headers_emp_b = {"Authorization": f"Bearer {token_emp_b}"}

    # Register Normal User
    norm_data = {"name": "Normal", "email": "normal@home.com", "password": "password123", "confirm_password": "password123"}
    requests.post(f"{BASE_URL}/auth/register", json=norm_data)
    token_norm = requests.post(f"{BASE_URL}/auth/login", json={"email": norm_data["email"], "password": "password123"}).json()["data"]["access_token"]
    headers_norm = {"Authorization": f"Bearer {token_norm}"}

    print("\n--- Uploading Documents ---")
    with open("comp_a.txt", "w") as f: f.write("Company A Policy: Unlimited Vacation")
    with open("comp_b.txt", "w") as f: f.write("Company B Policy: Free Lunch")
    with open("norm.txt", "w") as f: f.write("Personal Secret: 12345")

    with open("comp_a.txt", "rb") as f:
        res = requests.post(f"{BASE_URL}/documents/upload", headers=headers_admin_a, files={"file": ("comp_a.txt", f, "text/plain")})
        doc_comp_a_id = res.json()["data"]["document_id"]
        
    with open("comp_b.txt", "rb") as f:
        # Emp B is an employee, wait, can employee upload?
        # The prompt says Employee cannot upload company documents. So we need Admin B.
        pass
        
    inv_admin_b = requests.post(f"{BASE_URL}/admin/companies/{comp_b['id']}/invites", headers=headers_sa, json={"role": "COMPANY_ADMIN", "usage_limit": 1, "expires_in_days": 1}).json()["data"]["code"]
    admin_b_data = {"name": "Admin B", "email": "adminb@compb.com", "password": "password123", "confirm_password": "password123", "invite_code": inv_admin_b}
    requests.post(f"{BASE_URL}/auth/register", json=admin_b_data)
    headers_admin_b = {"Authorization": f"Bearer " + requests.post(f"{BASE_URL}/auth/login", json={"email": admin_b_data["email"], "password": "password123"}).json()["data"]["access_token"]}
    
    with open("comp_b.txt", "rb") as f:
        res = requests.post(f"{BASE_URL}/documents/upload", headers=headers_admin_b, files={"file": ("comp_b.txt", f, "text/plain")})
        doc_comp_b_id = res.json()["data"]["document_id"]
        
    with open("norm.txt", "rb") as f:
        res = requests.post(f"{BASE_URL}/documents/upload", headers=headers_norm, files={"file": ("norm.txt", f, "text/plain")})
        doc_norm_id = res.json()["data"]["document_id"]

    print_result("Documents uploaded successfully", doc_comp_a_id and doc_comp_b_id and doc_norm_id)
    time.sleep(1) # Ensure indexing completes

    print("\n--- Cross-Company Attack Tests ---")
    
    # 1. Employee A queries Company B
    res_chat = requests.post(f"{BASE_URL}/chat/ask", headers=headers_emp_a, json={"question": "What is Company B Policy?"})
    if res_chat.status_code != 200: print("Chat 1 Response:", res_chat.text)
    ans = res_chat.json()["data"]["answer"]
    print_result("Employee A cannot query Company B", "Free Lunch" not in ans and "couldn't find" in ans.lower(), ans)
    
    # 2. Employee A queries Normal User
    res_chat = requests.post(f"{BASE_URL}/chat/ask", headers=headers_emp_a, json={"question": "What is the Personal Secret?"})
    if res_chat.status_code != 200: print("Chat 2 Response:", res_chat.text)
    ans = res_chat.json()["data"]["answer"]
    print_result("Employee A cannot query Normal User", "12345" not in ans and "couldn't find" in ans.lower(), ans)
    
    # 3. Normal User queries Company A
    res_chat = requests.post(f"{BASE_URL}/chat/ask", headers=headers_norm, json={"question": "What is Company A Policy?"})
    if res_chat.status_code != 200: print("Chat 3 Response:", res_chat.text)
    ans = res_chat.json()["data"]["answer"]
    print_result("Normal User cannot query Company A", "Unlimited Vacation" not in ans and "couldn't find" in ans.lower(), ans)
    
    # 4. Normal User queries own doc
    res_chat = requests.post(f"{BASE_URL}/chat/ask", headers=headers_norm, json={"question": "What is the Personal Secret?"})
    if res_chat.status_code != 200:
        print("Chat Response:", res_chat.text)
    ans = res_chat.json()["data"]["answer"]
    print_result("Normal User CAN query own document", "12345" in ans)

    print("\n--- Deletion Security Tests ---")
    
    # Admin A tries to delete Company B doc
    res_del = requests.delete(f"{BASE_URL}/documents/{doc_comp_b_id}", headers=headers_admin_a)
    print_result("Admin A cannot delete Company B doc (403/404)", res_del.status_code in [403, 404])
    
    # Normal tries to delete Company A doc
    res_del = requests.delete(f"{BASE_URL}/documents/{doc_comp_a_id}", headers=headers_norm)
    print_result("Normal User cannot delete Company A doc", res_del.status_code in [403, 404])
    
    # Normal User deletes own doc
    res_del = requests.delete(f"{BASE_URL}/documents/{doc_norm_id}", headers=headers_norm)
    print_result("Normal User CAN delete own doc", res_del.status_code == 200)

if __name__ == "__main__":
    run_tests()
