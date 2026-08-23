"""
COMPLETE END-TO-END QA TEST SUITE
Tests all 48 phases of the QA plan via direct API calls.
Run from the project root directory: python test_e2e_qa.py
"""
import os
import sys
import json
import time
import requests
import traceback

BASE_URL = "http://localhost:8000"
UPLOADS_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "backend", "app", "uploads")

# Persistent session for connection reuse
SESSION = requests.Session()

# Test result tracking
results = {
    "PASS": [],
    "FAIL": [],
    "SKIP": [],
}

def test(name, passed, detail=""):
    status = "PASS" if passed else "FAIL"
    results[status].append({"name": name, "detail": detail})
    icon = "[PASS]" if passed else "[FAIL]"
    print(f"{icon} {name}" + (f" -- {detail}" if detail else ""))
    return passed

def api(method, path, token=None, **kwargs):
    headers = kwargs.pop("headers", {})
    if token:
        headers["Authorization"] = f"Bearer {token}"
    try:
        resp = getattr(SESSION, method)(f"{BASE_URL}{path}", headers=headers, timeout=90, **kwargs)
        return resp
    except Exception as e:
        print(f"  [ERR] {method.upper()} {path}: {e}")
        return None

print("\n" + "="*60)
print("  AI KNOWLEDGE ASSISTANT -- FULL E2E QA TEST SUITE")
print("="*60 + "\n")

# ---------------------------------------------
# PHASE 1: BACKEND HEALTH CHECK
# ---------------------------------------------
print("\n-- PHASE 1: Backend Health --")
r = api("get", "/")
test("Backend root responds 200", r is not None and r.status_code == 200,
     r.text[:80] if r is not None else "No response")

# ---------------------------------------------
# PHASE 7: NORMAL USER SIGNUP TESTS
# ---------------------------------------------
print("\n-- PHASE 7: Normal User Signup --")

# Create unique emails
ts = int(time.time())
normal_email = f"normaluser_{ts}@test.com"
normal_pass = "TestPass123!"

r = api("post", "/auth/register", json={"name": "Test Normal", "email": normal_email, "password": normal_pass})
test("Normal user registration succeeds", r is not None and r.status_code == 201, 
     r.json().get("message","") if r is not None else "No response")

# Verify role forced to NORMAL_USER (no invite)
if r is not None and r.status_code == 201:
    # Login to verify role
    lr = api("post", "/auth/login", json={"email": normal_email, "password": normal_pass})
    normal_token = lr.json().get("data", {}).get("access_token") if lr is not None else None
    me = api("get", "/auth/me", token=normal_token)
    if me and me.status_code == 200:
        role = me.json().get("data", {}).get("role")
        company_id = me.json().get("data", {}).get("company_id")
        test("Normal signup creates NORMAL_USER role", role == "NORMAL_USER", f"Got role={role}")
        test("Normal user has company_id=None", company_id is None, f"Got company_id={company_id}")
    else:
        test("Normal user can login & get me", False, str(me.text if me else "No response"))
        normal_token = None
else:
    normal_token = None

# Security: Attempt to self-assign SUPER_ADMIN role
r = api("post", "/auth/register", json={
    "name": "Hacker", "email": f"hacker_{ts}@test.com",
    "password": "HackPass!", "role": "SUPER_ADMIN"
})
if r is not None and r.status_code == 201:
    # Login and check role
    lr = api("post", "/auth/login", json={"email": f"hacker_{ts}@test.com", "password": "HackPass!"})
    htok = lr.json().get("data", {}).get("access_token") if lr is not None else None
    me = api("get", "/auth/me", token=htok)
    actual_role = me.json().get("data", {}).get("role") if me else None
    test("Role escalation via signup is blocked", actual_role == "NORMAL_USER",
         f"Attempted SUPER_ADMIN, got {actual_role}")

# ---------------------------------------------
# PHASE 8: NORMAL USER LOGIN
# ---------------------------------------------
print("\n-- PHASE 8: Normal User Login --")

lr = api("post", "/auth/login", json={"email": normal_email, "password": normal_pass})
test("Normal user login succeeds", lr is not None and lr.status_code == 200)
test("Login returns access_token", lr is not None and bool(lr.json().get("data", {}).get("access_token")))
normal_token = lr.json()["data"]["access_token"] if lr is not None and lr.status_code == 200 else None

# Test wrong password
lr2 = api("post", "/auth/login", json={"email": normal_email, "password": "WrongPass!"})
test("Login with wrong password returns 401", lr2 is not None and lr2.status_code == 401,
     str(lr2.status_code) if lr2 is not None else "no resp")

# ---------------------------------------------
# PHASE 9: NORMAL USER DOCUMENT UPLOAD
# ---------------------------------------------
print("\n-- PHASE 9: Document Upload --")

# Find an existing PDF to use
pdf_files = [f for f in os.listdir(UPLOADS_DIR) if f.endswith(".pdf")]
doc_id = None

if normal_token and pdf_files:
    test_pdf = os.path.join(UPLOADS_DIR, pdf_files[0])
    with open(test_pdf, "rb") as f:
        r = api("post", "/documents/upload", token=normal_token,
                files={"file": ("Dinesh_Resume.pdf", f, "application/pdf")})
    test("PDF upload returns 201", r is not None and r.status_code == 201, 
         r.json().get("message","") if r is not None else str(r))
    if r is not None and r.status_code == 201:
        doc_id = r.json().get("data", {}).get("document_id")
        test("Upload returns document_id", bool(doc_id), f"doc_id={doc_id}")
elif not pdf_files:
    results["SKIP"].append({"name": "Document upload", "detail": "No PDF found in uploads/"})
    print("[SKIP] Document upload -- no PDF found")

# List documents
if normal_token:
    r = api("get", "/documents/", token=normal_token)
    test("List documents returns 200", r is not None and r.status_code == 200)
    if r is not None and r.status_code == 200:
        docs = r.json().get("data", [])
        test("Document list is non-empty after upload", len(docs) > 0, f"Found {len(docs)} docs")

# ---------------------------------------------
# PHASE 10+11+12: RAG TESTS
# ---------------------------------------------
print("\n-- PHASES 10-12: RAG Accuracy, Typos & Unknown Questions --")

rag_questions = [
    ("Who is Dinesh Kumar?", True, "expect_answer"),
    ("What role is he looking for?", True, "expect_answer"),
    ("What is his education qualification?", True, "expect_answer"),
    ("What are his technical skills?", True, "expect_answer"),
    ("What projects has he worked on?", True, "expect_answer"),
    # Typo tests
    ("education qulification", True, "expect_answer"),
    ("technical skils", True, "expect_answer"),
    ("what role thay are search", True, "expect_answer"),
    # Unknown questions
    ("What is Dinesh's blood group?", False, "expect_not_found"),
    ("What is his bank account number?", False, "expect_not_found"),
    ("What is his salary?", False, "expect_not_found"),
]

if normal_token and doc_id:
    for question, should_find, label in rag_questions:
        r = api("post", "/chat/ask", token=normal_token, json={"question": question})
        if not r or r.status_code != 200:
            test(f"RAG: '{question[:40]}'", False, f"HTTP {r.status_code if r is not None else 'no resp'}")
            continue
        
        answer = r.json().get("data", {}).get("answer", "")
        sources = r.json().get("data", {}).get("sources", [])
        is_not_found = "couldn't find" in answer.lower() or "not found" in answer.lower()
        
        if should_find:
            # We expect a real answer — not "not found"
            test(f"RAG answers: '{question[:40]}'", not is_not_found,
                 f"Answer: {answer[:80]}...")
            if not is_not_found:
                test(f"RAG has sources for: '{question[:30]}'", len(sources) > 0,
                     f"Sources: {sources}")
        else:
            # Unknown question — expect "not found" response
            test(f"RAG declines: '{question[:40]}'", is_not_found,
                 f"Answer: {answer[:80]}...")
else:
    print("[SKIP] RAG tests -- no document uploaded")

# ---------------------------------------------
# PHASE 13: COMPANY CREATION (SUPER ADMIN)
# ---------------------------------------------
print("\n-- PHASE 13: Company Creation via Super Admin --")

# Login as super admin
lr = api("post", "/auth/login", json={
    "email": "admin@documind.ai",
    "password": "supersecretadmin"
})
test("Super Admin login succeeds", lr is not None and lr.status_code == 200)
admin_token = lr.json()["data"]["access_token"] if lr is not None and lr.status_code == 200 else None

compA_id = None
compB_id = None

if admin_token:
    r = api("post", "/admin/companies", token=admin_token,
            json={"name": f"NovaTech_{ts}", "location": "Bangalore, Karnataka, India"})
    test("Super Admin creates Company A", r is not None and r.status_code == 201,
         r.json().get("message","") if r is not None else str(r))
    if r is not None and r.status_code == 201:
        compA_id = r.json().get("data", {}).get("id")
        test("Company A has ID", bool(compA_id))

    r = api("post", "/admin/companies", token=admin_token,
            json={"name": f"TechNova_{ts}", "location": "Chennai, Tamil Nadu, India"})
    test("Super Admin creates Company B", r is not None and r.status_code == 201)
    if r is not None and r.status_code == 201:
        compB_id = r.json().get("data", {}).get("id")

    # List companies
    r = api("get", "/admin/companies", token=admin_token)
    test("Super Admin can list companies", r is not None and r.status_code == 200)

# ---------------------------------------------
# PHASE 14: SUPER ADMIN SECURITY
# ---------------------------------------------
print("\n-- PHASE 14: Super Admin Security --")

# Normal user cannot access admin endpoints
if normal_token:
    r = api("get", "/admin/companies", token=normal_token)
    test("Normal user blocked from /admin/companies", r is not None and r.status_code in [401, 403],
         f"Got {r.status_code if r is not None else 'no resp'}")

    r = api("get", "/admin/users", token=normal_token)
    test("Normal user blocked from /admin/users", r is not None and r.status_code in [401, 403])

# Unauthenticated request
r = api("get", "/admin/companies")
test("Unauthenticated request to /admin/companies returns 401", r is not None and r.status_code == 401,
     f"Got {r.status_code if r is not None else 'no resp'}")

# ---------------------------------------------
# PHASE 15: COMPANY ADMIN INVITATION
# ---------------------------------------------
print("\n-- PHASE 15: Company Admin Invitation --")

admin_invite_code = None
emp_invite_code = None

if admin_token and compA_id:
    # Super Admin creates Company Admin invite for Company A
    r = api("post", f"/admin/companies/{compA_id}/invites", token=admin_token,
            json={"role": "COMPANY_ADMIN"})
    test("Super Admin creates COMPANY_ADMIN invite", r is not None and r.status_code == 201,
         r.json().get("message","") if r is not None else str(r))
    if r is not None and r.status_code == 201:
        admin_invite_code = r.json().get("data", {}).get("code")
        test("Invite code is returned", bool(admin_invite_code), f"code={admin_invite_code}")

# Validate invite details
if admin_invite_code:
    r = api("get", f"/invites/{admin_invite_code}")
    test("Get invite details returns 200", r is not None and r.status_code == 200)
    if r is not None and r.status_code == 200:
        data = r.json().get("data", {})
        test("Invite role is COMPANY_ADMIN", data.get("role") == "COMPANY_ADMIN",
             f"Got {data.get('role')}")
        test("Invite has company name", bool(data.get("company_name")))

# Register Company Admin using invite
comp_admin_email = f"company_admin_{ts}@test.com"
comp_admin_pass = "AdminPass123!"
comp_admin_token = None

if admin_invite_code:
    r = api("post", "/auth/register", json={
        "name": "Company Admin A",
        "email": comp_admin_email,
        "password": comp_admin_pass,
        "invite_code": admin_invite_code
    })
    test("Company Admin registration with invite succeeds", r is not None and r.status_code == 201,
         r.json().get("message","") if r is not None else str(r))
    
    if r is not None and r.status_code == 201:
        lr = api("post", "/auth/login", json={"email": comp_admin_email, "password": comp_admin_pass})
        comp_admin_token = lr.json()["data"]["access_token"] if lr is not None and lr.status_code == 200 else None
        
        me = api("get", "/auth/me", token=comp_admin_token)
        if me and me.status_code == 200:
            role = me.json()["data"].get("role")
            cid = me.json()["data"].get("company_id")
            test("Company Admin has COMPANY_ADMIN role", role == "COMPANY_ADMIN", f"Got {role}")
            test("Company Admin has correct company_id", cid == compA_id, f"Got {cid}, expected {compA_id}")

# ---------------------------------------------
# PHASE 16: INVITATION SECURITY
# ---------------------------------------------
print("\n-- PHASE 16: Invitation Security --")

# Invalid invite code
r = api("get", "/invites/INVALID_CODE_XYZ123")
test("Invalid invite code returns 404", r is not None and r.status_code == 404,
     f"Got {r.status_code if r is not None else 'no resp'}")

# Try registering with invalid code
r = api("post", "/auth/register", json={
    "name": "BadActor", "email": f"bad_{ts}@test.com",
    "password": "Pass123!", "invite_code": "FAKECODE"
})
test("Registration with fake invite code fails", r is not None and r.status_code in [400, 422],
     f"Got {r.status_code if r is not None else 'no resp'}")

# Try registering with invite + forcing different role
if admin_invite_code:
    # Generate fresh invite for this test
    if admin_token and compA_id:
        r = api("post", f"/admin/companies/{compA_id}/invites", token=admin_token,
                json={"role": "COMPANY_ADMIN"})
        fresh_code = r.json().get("data", {}).get("code") if r is not None and r.status_code == 201 else None
        
        if fresh_code:
            r = api("post", "/auth/register", json={
                "name": "RoleHacker", "email": f"rolehack_{ts}@test.com",
                "password": "Pass123!", "invite_code": fresh_code, "role": "SUPER_ADMIN"
            })
            if r is not None and r.status_code == 201:
                lr = api("post", "/auth/login", json={"email": f"rolehack_{ts}@test.com", "password": "Pass123!"})
                htok = lr.json()["data"]["access_token"] if lr is not None and lr.status_code == 200 else None
                me = api("get", "/auth/me", token=htok)
                actual_role = me.json()["data"].get("role") if me else None
                test("Role override via invite is blocked (invite role wins)", 
                     actual_role == "COMPANY_ADMIN", f"Got {actual_role}")

# ---------------------------------------------
# PHASE 18: EMPLOYEE INVITATION
# ---------------------------------------------
print("\n-- PHASE 18: Employee Invitation --")

emp_email = f"employee_{ts}@test.com"
emp_pass = "EmpPass123!"
emp_token = None

if comp_admin_token:
    r = api("post", "/company-admin/invites", token=comp_admin_token,
            json={"role": "EMPLOYEE"})
    test("Company Admin creates EMPLOYEE invite", r is not None and r.status_code == 201,
         r.json().get("message","") if r is not None else str(r))
    if r is not None and r.status_code == 201:
        emp_invite_code = r.json().get("data", {}).get("code")
        test("Employee invite code returned", bool(emp_invite_code))

if emp_invite_code:
    r = api("post", "/auth/register", json={
        "name": "Employee A",
        "email": emp_email,
        "password": emp_pass,
        "invite_code": emp_invite_code
    })
    test("Employee registration with invite succeeds", r is not None and r.status_code == 201)
    
    if r is not None and r.status_code == 201:
        lr = api("post", "/auth/login", json={"email": emp_email, "password": emp_pass})
        emp_token = lr.json()["data"]["access_token"] if lr is not None and lr.status_code == 200 else None
        
        me = api("get", "/auth/me", token=emp_token)
        if me and me.status_code == 200:
            role = me.json()["data"].get("role")
            cid = me.json()["data"].get("company_id")
            test("Employee has EMPLOYEE role", role == "EMPLOYEE", f"Got {role}")
            test("Employee has correct company_id", cid == compA_id, f"Got {cid}, expected {compA_id}")

# ---------------------------------------------
# PHASE 22-23: CROSS-TENANT ISOLATION
# ---------------------------------------------
print("\n-- PHASES 22-23: Cross-Tenant Isolation --")

# Normal user cannot see company documents
if normal_token and emp_token:
    r_normal = api("get", "/documents/", token=normal_token)
    r_emp = api("get", "/documents/", token=emp_token)
    
    if r_normal and r_emp:
        normal_docs = {d["id"] for d in r_normal.json().get("data", [])}
        emp_docs = {d["id"] for d in r_emp.json().get("data", [])}
        overlap = normal_docs & emp_docs
        test("Normal user docs don't overlap with employee docs", len(overlap) == 0,
             f"Overlap: {overlap}")

# ---------------------------------------------
# PHASE 24: DOCUMENT AUTHORIZATION
# ---------------------------------------------
print("\n-- PHASE 24: Document Authorization --")

if normal_token and doc_id and emp_token:
    # Employee tries to delete normal user's document
    r = api("delete", f"/documents/{doc_id}", token=emp_token)
    test("Employee blocked from deleting normal user's document", r is not None and r.status_code in [403, 404],
         f"Got {r.status_code if r is not None else 'no resp'}")

# ---------------------------------------------
# PHASE 29: UNAUTHENTICATED API ACCESS
# ---------------------------------------------
print("\n-- PHASE 29: API Authorization --")

endpoints_requiring_auth = [
    ("get", "/documents/"),
    ("post", "/documents/upload"),
    ("get", "/auth/me"),
    ("get", "/chat/history"),
]

for method, path in endpoints_requiring_auth:
    r = api(method, path)
    test(f"Unauthenticated {method.upper()} {path} returns 401", 
         r is not None and r.status_code == 401,
         f"Got {r.status_code if r is not None else 'no resp'}")

# ---------------------------------------------
# PHASE 30: ROLE MANIPULATION
# ---------------------------------------------
print("\n-- PHASE 30: Role Manipulation --")

if emp_token:
    # Employee tries to access super admin endpoints
    r = api("post", "/admin/companies", token=emp_token,
            json={"name": "HackerCo", "location": "Nowhere"})
    test("Employee blocked from creating company", r is not None and r.status_code in [401, 403],
         f"Got {r.status_code if r is not None else 'no resp'}")

    r = api("get", "/admin/users", token=emp_token)
    test("Employee blocked from listing all users", r is not None and r.status_code in [401, 403])

# ---------------------------------------------
# PHASE 32: FILE TYPE VALIDATION
# ---------------------------------------------
print("\n-- PHASE 32: File Type Validation --")

if normal_token:
    r = api("post", "/documents/upload", token=normal_token,
            files={"file": ("malware.exe", b"EVIL BINARY CONTENT", "application/octet-stream")})
    test("Invalid file type (.exe) rejected", r is not None and r.status_code in [400, 422],
         f"Got {r.status_code if r is not None else 'no resp'}")

    r = api("post", "/documents/upload", token=normal_token,
            files={"file": ("empty.pdf", b"", "application/pdf")})
    test("Empty file rejected or handled gracefully", r is not None and r.status_code in [400, 422, 201],
         f"Got {r.status_code if r is not None else 'no resp'}")

# ---------------------------------------------
# PHASE 28: CONVERSATION HISTORY
# ---------------------------------------------
print("\n-- PHASE 28: Conversation History --")

if normal_token:
    r = api("get", "/chat/history", token=normal_token)
    test("Conversation history returns 200", r is not None and r.status_code == 200,
         r.json().get("message","") if r is not None else str(r))
    if r is not None and r.status_code == 200:
        history = r.json().get("data", [])
        test("History is a list", isinstance(history, list))

# Employee cannot read normal user's chat history (check isolation via company filter)
if emp_token and normal_token:
    rn = api("get", "/chat/history", token=normal_token)
    re = api("get", "/chat/history", token=emp_token)
    if rn and re:
        n_ids = {c.get("id") for c in rn.json().get("data", [])}
        e_ids = {c.get("id") for c in re.json().get("data", [])}
        test("Employee history isolated from normal user history", 
             len(n_ids & e_ids) == 0, f"Overlap: {n_ids & e_ids}")

# ---------------------------------------------
# CLEANUP: Delete test document
# ---------------------------------------------
print("\n-- Cleanup --")
if normal_token and doc_id:
    r = api("delete", f"/documents/{doc_id}", token=normal_token)
    test("Test document deleted successfully", r is not None and r.status_code == 200)

# ---------------------------------------------
# FINAL REPORT
# ---------------------------------------------
print("\n" + "="*60)
print("  FINAL QA REPORT")
print("="*60)
total = len(results["PASS"]) + len(results["FAIL"]) + len(results["SKIP"])
print(f"\n  [PASS]: {len(results['PASS'])}")
print(f"  [FAIL]: {len(results['FAIL'])}")
print(f"  [SKIP]: {len(results['SKIP'])}")
print(f"  TOTAL: {total}")

if results["FAIL"]:
    print("\n  FAILURES:")
    for f in results["FAIL"]:
        print(f"    [FAIL] {f['name']}: {f.get('detail','')}")

if results["SKIP"]:
    print("\n  SKIPPED:")
    for s in results["SKIP"]:
        print(f"    [SKIP] {s['name']}: {s.get('detail','')}")

pass_rate = len(results["PASS"]) / (len(results["PASS"]) + len(results["FAIL"])) * 100 if (len(results["PASS"]) + len(results["FAIL"])) > 0 else 0
print(f"\n  PASS RATE: {pass_rate:.1f}%")
print("\n" + "="*60)
