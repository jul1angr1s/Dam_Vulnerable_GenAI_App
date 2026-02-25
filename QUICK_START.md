# Quick Start Guide

## 🚀 Running the Applications

### Start Vulnerable Application
```bash
./start-vulnerable-app.sh
# OR
cd vulnerable-app && source ../venv/bin/activate && python3 app.py
```
Access at: http://localhost:5000

### Start Secure Application  
```bash
./start-secure-app.sh
# OR
cd secure-app && source ../venv/bin/activate && python3 app.py
```
Access at: http://localhost:5001

## 🎯 Running Exploits

### Quick Test All Vulnerabilities
```bash
./run-exploits.sh
# OR
source venv/bin/activate && cd exploits && python3 test_all_vulnerabilities.py
```

### Individual Exploit Scripts
```bash
source venv/bin/activate
cd exploits

# SQL Injection
python3 sql_injection.py

# Cross-Site Scripting (XSS)
python3 xss_exploit.py

# Insecure Direct Object References (IDOR)
python3 idor_exploit.py

# Cross-Site Request Forgery (CSRF)
python3 csrf_exploit.py

# Broken Authentication
python3 broken_auth_exploit.py
```

## 🔑 Default Credentials

- **Admin**: `admin` / `admin123`
- **User**: `testuser` / `password123`

## 📚 Documentation

- `README.md` - Complete project overview
- `docs/vulnerability-analysis.md` - Detailed technical analysis
- `docs/` - Additional documentation

## ⚠️ Security Warning

The vulnerable application contains intentional security flaws. Never deploy it in production!
