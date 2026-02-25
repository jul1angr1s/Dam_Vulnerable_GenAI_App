# Cybersecurity Web Application Demo

## 🎓 Educational Purpose

This project is designed for **computer science students** to understand web application security vulnerabilities and their mitigations. It demonstrates both vulnerable and secure implementations of common web application features.

⚠️ **WARNING: The vulnerable application contains intentional security flaws. Never deploy it in a production environment!**

## 📋 Project Overview

This educational demonstration includes:

### Vulnerable Application (`vulnerable-app/`)
- **SQL Injection** - Login bypass and data extraction
- **Cross-Site Scripting (XSS)** - Stored XSS in profile pages
- **Broken Authentication** - Weak password hashing and session management
- **Insecure Direct Object References (IDOR)** - Unauthorized access to private posts
- **Cross-Site Request Forgery (CSRF)** - Admin function manipulation

### Secure Application (`secure-app/`)
- **Parameterized queries** - SQL injection prevention
- **HTML escaping** - XSS prevention
- **Strong authentication** - bcrypt hashing, secure sessions
- **Proper access control** - IDOR prevention
- **CSRF protection** - Token-based CSRF prevention

### Exploit Scripts (`exploits/`)
- 5 automated exploit demonstrations
- Educational explanations of each vulnerability
- Impact analysis and mitigation strategies

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- pip (Python package manager)

### Setup Instructions

1. **Clone/Download the project**
   ```bash
   cd cybersec-webapp-demo
   ```

2. **Create virtual environment**
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

## 🎯 Running the Demonstrations

### Step 1: Start the Vulnerable Application
```bash
cd vulnerable-app
python3 app.py
```
- Access at: http://localhost:5000
- Default credentials:
  - Admin: `admin` / `admin123`
  - User: `testuser` / `password123`

### Step 2: Run Exploit Scripts
```bash
cd exploits

# Test SQL Injection
python3 sql_injection.py

# Test XSS vulnerabilities
python3 xss_exploit.py

# Test IDOR vulnerabilities
python3 idor_exploit.py

# Test CSRF vulnerabilities
python3 csrf_exploit.py

# Test Broken Authentication
python3 broken_auth_exploit.py
```

### Step 3: Compare with Secure Version
```bash
cd secure-app
python3 app.py
```
- Access at: http://localhost:5001
- Run the same exploit scripts against port 5001 to see the protection in action

## 📚 Learning Modules

### Module 1: SQL Injection
**Location**: `vulnerable-app/app.py` (lines 133-190)  
**Exploit**: `exploits/sql_injection.py`

**Vulnerability**: Direct string concatenation in SQL queries
```python
query = f"SELECT id, username, is_admin FROM users WHERE username = '{username}' AND password = '{password_hash}'"
```

**Fix**: Parameterized queries
```python
cursor.execute('SELECT id, username, password_hash, is_admin FROM users WHERE username = ?', (username,))
```

### Module 2: Cross-Site Scripting (XSS)
**Location**: `vulnerable-app/app.py` (lines 246-312)  
**Exploit**: `exploits/xss_exploit.py`

**Vulnerability**: Direct HTML rendering without escaping
```python
return render_template_string(f'''<div>{user[2]}</div>''')
```

**Fix**: HTML escaping with Jinja2
```html
{{ user[2]|e if user[2] else 'No profile information' }}
```

### Module 3: Broken Authentication
**Location**: `vulnerable-app/app.py` (lines 23-24, 199-200)  
**Exploit**: `exploits/broken_auth_exploit.py`

**Vulnerabilities**:
- Weak secret key: `app.secret_key = 'supersecretkey123'`
- MD5 hashing: `hashlib.md5(password.encode()).hexdigest()`

**Fixes**:
- Secure random key: `app.secret_key = secrets.token_hex(32)`
- bcrypt hashing: `bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())`

### Module 4: Insecure Direct Object References (IDOR)
**Location**: `vulnerable-app/app.py` (lines 365-405)  
**Exploit**: `exploits/idor_exploit.py`

**Vulnerability**: No access control checks
```python
def view_post(post_id):
    # No authorization check - any user can view any post!
```

**Fix**: Proper authorization
```python
if private and not session.get('is_admin') and post_user_id != session['user_id']:
    flash('You do not have permission to view this post.')
    return redirect(url_for('posts'))
```

### Module 5: Cross-Site Request Forgery (CSRF)
**Location**: `vulnerable-app/app.py` (lines 407-425)  
**Exploit**: `exploits/csrf_exploit.py`

**Vulnerability**: No CSRF protection, GET requests for state changes
```python
@app.route('/admin/delete_user/<int:user_id>')  # GET request!
def delete_user(user_id):
    # No CSRF token validation
```

**Fix**: CSRF tokens and POST requests
```python
@app.route('/admin/delete_user/<int:user_id>', methods=['POST'])
def delete_user(user_id):
    csrf_token = request.form.get('csrf_token')
    if not validate_csrf_token(csrf_token):
        flash('Security token invalid.')
        return redirect(url_for('admin'))
```

## 🔍 Exploit Demonstrations

### SQL Injection Demo
```bash
# Bypass login with SQL injection
Username: admin' OR '1'='1
Password: anything

# This will log you in as admin without knowing the password!
```

### XSS Demo
```bash
# Inject malicious script in profile
Profile: <script>alert('XSS Attack!')</script>

# When anyone views your profile, the script executes
```

### IDOR Demo
```bash
# Access admin's private post as regular user
http://localhost:5000/view_post/1

# Regular users shouldn't see admin's private content!
```

### CSRF Demo
```bash
# Start CSRF server
python3 exploits/csrf_server.py 8080

# Login as admin, then visit:
http://localhost:8080/csrf_attack_img.html
```

## 🛡️ Security Comparison

| Vulnerability | Vulnerable App | Secure App |
|---------------|----------------|------------|
| SQL Injection | ❌ String concatenation | ✅ Parameterized queries |
| XSS | ❌ Raw HTML output | ✅ HTML escaping |
| Weak Auth | ❌ MD5 + weak secret | ✅ bcrypt + secure secret |
| IDOR | ❌ No access control | ✅ Authorization checks |
| CSRF | ❌ No protection | ✅ CSRF tokens |
| Session Security | ❌ Insecure cookies | ✅ Secure attributes |
| Rate Limiting | ❌ No protection | ✅ Account lockout |
| Input Validation | ❌ No validation | ✅ Comprehensive validation |

## 📖 Additional Resources

### Documentation
- `docs/vulnerability-analysis.md` - Detailed vulnerability explanations
- `docs/security-assessment-report.md` - Comprehensive security assessment
- `docs/mitigation-strategies.md` - Security implementation guide

### Tools
- `exploits/md5_cracker.py` - Password hash cracking demonstration
- `exploits/csrf_server.py` - CSRF attack hosting server
- `exploits/xss_demo.html` - XSS payload examples

## 🎓 Educational Exercises

### Exercise 1: Vulnerability Discovery
1. Run the vulnerable application
2. Try to find vulnerabilities without looking at the code
3. Document your findings
4. Compare with the provided exploit scripts

### Exercise 2: Exploit Development
1. Create your own exploit scripts
2. Test different attack vectors
3. Measure the impact of each vulnerability

### Exercise 3: Security Implementation
1. Review the secure application code
2. Understand each security control
3. Implement additional security measures

### Exercise 4: Security Assessment
1. Perform a security assessment of both applications
2. Use the provided exploit scripts
3. Document findings in a security report

## ⚖️ Legal and Ethical Considerations

### Educational Use Only
- This project is designed for educational purposes
- Never test these techniques on systems you don't own
- Always obtain proper authorization before security testing

### Responsible Disclosure
- If you find vulnerabilities in real applications, report them responsibly
- Follow coordinated vulnerability disclosure practices
- Respect bug bounty program rules and guidelines

### Professional Ethics
- Use security knowledge to protect and defend
- Follow professional codes of conduct
- Consider the impact of security research on others

## 🚨 Important Warnings

1. **Never deploy the vulnerable application in production**
2. **Only test on systems you own or have explicit permission to test**
3. **Use isolated environments (virtual machines, containers)**
4. **Keep exploit tools secure and don't share with unauthorized persons**
5. **Follow your institution's acceptable use policies**

## 📞 Support and Contact

For educational support or questions about this project:
- Check the documentation in the `docs/` folder
- Review the inline comments in the code
- Examine the exploit script explanations

## 📄 License

This project is provided for educational purposes under the MIT License. See LICENSE file for details.

---

**Remember**: The goal is to learn how to build secure applications, not to become an attacker. Use this knowledge responsibly to make the web a safer place! 🛡️