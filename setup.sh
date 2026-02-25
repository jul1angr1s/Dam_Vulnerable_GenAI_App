#!/bin/bash

# Cybersecurity Web Application Demo Setup Script
# ===============================================
# This script sets up the complete educational cybersecurity demonstration
# including both vulnerable and secure web applications with exploit scripts.

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_header() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

# Check if Python 3 is installed
check_python() {
    if command -v python3 &> /dev/null; then
        PYTHON_VERSION=$(python3 --version | cut -d' ' -f2)
        print_success "Python 3 found: $PYTHON_VERSION"
        return 0
    else
        print_error "Python 3 is not installed!"
        print_info "Please install Python 3.8 or later from https://python.org"
        return 1
    fi
}

# Check if pip is installed
check_pip() {
    if command -v pip3 &> /dev/null || command -v pip &> /dev/null; then
        print_success "pip found"
        return 0
    else
        print_error "pip is not installed!"
        print_info "Please install pip: python3 -m ensurepip --upgrade"
        return 1
    fi
}

# Create virtual environment
setup_venv() {
    print_info "Setting up virtual environment..."
    
    if [ -d "venv" ]; then
        print_warning "Virtual environment already exists. Removing old one..."
        rm -rf venv
    fi
    
    python3 -m venv venv
    
    # Activate virtual environment
    source venv/bin/activate
    
    print_success "Virtual environment created and activated"
}

# Install Python dependencies
install_dependencies() {
    print_info "Installing Python dependencies..."
    
    # Make sure we're in the virtual environment
    source venv/bin/activate
    
    # Upgrade pip first
    pip install --upgrade pip
    
    # Install required packages
    pip install Flask==2.3.3
    pip install Flask-Session==0.5.0
    pip install Werkzeug==2.3.7
    pip install requests==2.31.0
    pip install bcrypt==4.0.1
    
    # Try to install selenium (optional)
    if pip install selenium==4.15.0 2>/dev/null; then
        print_success "Selenium installed (optional for advanced testing)"
    else
        print_warning "Could not install selenium (optional dependency)"
    fi
    
    print_success "Dependencies installed successfully"
}

# Make scripts executable
setup_scripts() {
    print_info "Setting up executable scripts..."
    
    # Make exploit scripts executable
    chmod +x exploits/*.py
    chmod +x vulnerable-app/app.py
    chmod +x secure-app/app.py
    
    print_success "Scripts made executable"
}

# Create launcher scripts
create_launchers() {
    print_info "Creating launcher scripts..."
    
    # Create vulnerable app launcher
    cat > start-vulnerable-app.sh << 'EOF'
#!/bin/bash
echo "Starting Vulnerable Web Application..."
echo "WARNING: This application contains intentional security vulnerabilities!"
echo "Only use for educational purposes in a safe environment."
echo ""
echo "Access at: http://localhost:5000"
echo "Press Ctrl+C to stop"
echo ""

cd vulnerable-app
source ../venv/bin/activate
python3 app.py
EOF

    # Create secure app launcher
    cat > start-secure-app.sh << 'EOF'
#!/bin/bash
echo "Starting Secure Web Application..."
echo "This application demonstrates proper security implementations."
echo ""
echo "Access at: http://localhost:5001"
echo "Press Ctrl+C to stop"
echo ""

cd secure-app
source ../venv/bin/activate
python3 app.py
EOF

    # Create exploit runner
    cat > run-exploits.sh << 'EOF'
#!/bin/bash
echo "Running Vulnerability Exploit Scripts..."
echo "Make sure the vulnerable application is running first!"
echo ""

source venv/bin/activate
cd exploits

echo "Available exploit scripts:"
echo "1. SQL Injection: python3 sql_injection.py"
echo "2. XSS: python3 xss_exploit.py"  
echo "3. IDOR: python3 idor_exploit.py"
echo "4. CSRF: python3 csrf_exploit.py"
echo "5. Broken Auth: python3 broken_auth_exploit.py"
echo "6. Test All: python3 test_all_vulnerabilities.py"
echo ""

read -p "Enter script number (1-6) or press Enter for all tests: " choice

case $choice in
    1) python3 sql_injection.py ;;
    2) python3 xss_exploit.py ;;
    3) python3 idor_exploit.py ;;
    4) python3 csrf_exploit.py ;;
    5) python3 broken_auth_exploit.py ;;
    6) python3 test_all_vulnerabilities.py ;;
    "") python3 test_all_vulnerabilities.py ;;
    *) echo "Invalid choice. Running all tests..."; python3 test_all_vulnerabilities.py ;;
esac
EOF

    chmod +x start-vulnerable-app.sh
    chmod +x start-secure-app.sh
    chmod +x run-exploits.sh
    
    print_success "Launcher scripts created"
}

# Create quick reference guide
create_quick_reference() {
    cat > QUICK_START.md << 'EOF'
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
EOF

    print_success "Quick reference guide created"
}

# Verify installation
verify_installation() {
    print_info "Verifying installation..."
    
    # Check if virtual environment exists
    if [ ! -d "venv" ]; then
        print_error "Virtual environment not found"
        return 1
    fi
    
    # Check if main scripts exist
    local scripts=(
        "vulnerable-app/app.py"
        "secure-app/app.py"
        "exploits/sql_injection.py"
        "exploits/xss_exploit.py"
        "exploits/idor_exploit.py"
        "exploits/csrf_exploit.py"
        "exploits/broken_auth_exploit.py"
        "exploits/test_all_vulnerabilities.py"
    )
    
    for script in "${scripts[@]}"; do
        if [ -f "$script" ]; then
            print_success "Found: $script"
        else
            print_error "Missing: $script"
            return 1
        fi
    done
    
    # Test virtual environment activation
    source venv/bin/activate
    
    # Check if Flask is installed
    if python3 -c "import flask" 2>/dev/null; then
        print_success "Flask installation verified"
    else
        print_error "Flask not properly installed"
        return 1
    fi
    
    # Check if bcrypt is installed
    if python3 -c "import bcrypt" 2>/dev/null; then
        print_success "bcrypt installation verified"
    else
        print_error "bcrypt not properly installed"
        return 1
    fi
    
    print_success "Installation verification complete"
}

# Main setup function
main() {
    print_header "Cybersecurity Web Application Demo Setup"
    
    echo "This script will set up the complete cybersecurity demonstration including:"
    echo "• Vulnerable web application with 5 security flaws"
    echo "• Secure web application with proper security measures"
    echo "• Exploit scripts for educational testing"
    echo "• Complete documentation and quick start guides"
    echo ""
    
    # Check prerequisites
    print_header "Checking Prerequisites"
    if ! check_python; then
        exit 1
    fi
    
    if ! check_pip; then
        exit 1
    fi
    
    # Setup virtual environment
    print_header "Setting Up Virtual Environment"
    setup_venv
    
    # Install dependencies
    print_header "Installing Dependencies"
    install_dependencies
    
    # Setup scripts
    print_header "Configuring Scripts"
    setup_scripts
    create_launchers
    create_quick_reference
    
    # Verify installation
    print_header "Verifying Installation"
    if verify_installation; then
        print_header "Setup Complete!"
        echo ""
        print_success "Cybersecurity Web Application Demo is ready!"
        echo ""
        print_info "Next steps:"
        echo "  1. Read QUICK_START.md for usage instructions"
        echo "  2. Start vulnerable app: ./start-vulnerable-app.sh"
        echo "  3. Run exploits: ./run-exploits.sh"
        echo "  4. Compare with secure app: ./start-secure-app.sh"
        echo ""
        print_warning "Remember: Only use for educational purposes!"
    else
        print_error "Setup verification failed. Please check the errors above."
        exit 1
    fi
}

# Run main function
main "$@"