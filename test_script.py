import requests
import time

BASE_URL = "http://localhost:8000"

def run_tests():
    print("Testing DocuMind AI End-to-End...")
    
    # Wait for server to start with retries
    print("Waiting for server to start...")
    for i in range(30):
        try:
            requests.get(f"{BASE_URL}/")
            break
        except requests.exceptions.ConnectionError:
            time.sleep(2)
    else:
        print("Server did not start in time.")
        return
    
    try:
        # 1. Register User
        print("\n1. Registering user...")
        reg_data = {
            "name": "Demo User",
            "email": "demo@documind.ai",
            "password": "SecurePassword123!"
        }
        res = requests.post(f"{BASE_URL}/auth/register", json=reg_data)
        if res.status_code == 400 and "already exists" in res.text:
            print("User already registered. Proceeding...")
        else:
            print("Register response:", res.json())

        # 2. Login User
        print("\n2. Logging in...")
        login_data = {
            "email": "demo@documind.ai",
            "password": "SecurePassword123!"
        }
        res = requests.post(f"{BASE_URL}/auth/login", json=login_data)
        res_data = res.json()
        print("Login response:", res_data)
        token = res_data["data"]["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 3. Create a demo file
        with open("demo_policy.txt", "w") as f:
            f.write("DocuMind AI Leave Policy:\nAll employees are entitled to 20 days of paid time off per year. Sick leave is 10 days.")

        # 4. Upload Document
        print("\n3. Uploading document...")
        with open("demo_policy.txt", "rb") as f:
            files = {"file": ("demo_policy.txt", f, "text/plain")}
            res = requests.post(f"{BASE_URL}/documents/upload", headers=headers, files=files)
        print("Upload response:", res.json())

        # 5. Ask Question
        print("\n4. Asking question...")
        chat_data = {"question": "How many days of paid time off do I get?"}
        res = requests.post(f"{BASE_URL}/chat/ask", headers=headers, json=chat_data)
        print("Chat response:", res.json())

        print("\nEnd-to-End Tests Complete!")

    except Exception as e:
        print(f"Test failed: {e}")

if __name__ == "__main__":
    run_tests()
