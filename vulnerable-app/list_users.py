#!/usr/bin/env python3
"""
User List Script for Vulnerable Web Application
==============================================
This script connects to the SQLite database and lists all registered users.
For educational and administrative purposes.
"""

import sqlite3
import os
import hashlib
from datetime import datetime

def connect_db():
    """Connect to the vulnerable app database"""
    db_path = 'vulnerable_app.db'
    if not os.path.exists(db_path):
        print(f"❌ Database file '{db_path}' not found!")
        print("Make sure you're running this script from the vulnerable-app directory")
        print("and that the web application has been initialized at least once.")
        return None
    
    try:
        conn = sqlite3.connect(db_path)
        return conn
    except Exception as e:
        print(f"❌ Error connecting to database: {e}")
        return None

def list_all_users():
    """List all registered users from the database"""
    conn = connect_db()
    if not conn:
        return
    
    try:
        cursor = conn.cursor()
        
        # Get all users with their information
        cursor.execute('''
            SELECT id, username, email, password, is_admin, profile 
            FROM users 
            ORDER BY id
        ''')
        users = cursor.fetchall()
        
        if not users:
            print("📭 No users found in the database.")
            return
        
        print("👥 REGISTERED USERS")
        print("=" * 80)
        print(f"{'ID':<4} {'Username':<15} {'Email':<25} {'Admin':<7} {'Profile':<20}")
        print("-" * 80)
        
        for user in users:
            user_id, username, email, password_hash, is_admin, profile = user
            admin_status = "✅ Yes" if is_admin else "❌ No"
            profile_preview = (profile[:17] + "...") if profile and len(profile) > 20 else (profile or "")
            
            print(f"{user_id:<4} {username:<15} {email:<25} {admin_status:<7} {profile_preview:<20}")
        
        print("-" * 80)
        print(f"📊 Total users: {len(users)}")
        
        # Count admins vs regular users
        admin_count = sum(1 for user in users if user[4])
        regular_count = len(users) - admin_count
        print(f"👑 Admin users: {admin_count}")
        print(f"👤 Regular users: {regular_count}")
        
    except Exception as e:
        print(f"❌ Error querying database: {e}")
    finally:
        conn.close()

def list_users_detailed():
    """List users with more detailed information"""
    conn = connect_db()
    if not conn:
        return
    
    try:
        cursor = conn.cursor()
        
        # Get all users with their information
        cursor.execute('''
            SELECT id, username, email, password, is_admin, profile 
            FROM users 
            ORDER BY id
        ''')
        users = cursor.fetchall()
        
        if not users:
            print("📭 No users found in the database.")
            return
        
        print("👥 DETAILED USER INFORMATION")
        print("=" * 60)
        
        for i, user in enumerate(users, 1):
            user_id, username, email, password_hash, is_admin, profile = user
            
            print(f"\n🔍 User #{i}")
            print(f"   ID: {user_id}")
            print(f"   Username: {username}")
            print(f"   Email: {email}")
            print(f"   Password Hash: {password_hash[:20]}..." if password_hash else "   Password Hash: None")
            print(f"   Admin Status: {'✅ Administrator' if is_admin else '👤 Regular User'}")
            print(f"   Profile: {profile if profile else '(No profile information)'}")
            
            if i < len(users):
                print("-" * 40)
        
        print(f"\n📊 Summary: {len(users)} total users")
        
    except Exception as e:
        print(f"❌ Error querying database: {e}")
    finally:
        conn.close()

def verify_default_credentials():
    """Verify if default credentials are still active"""
    conn = connect_db()
    if not conn:
        return
    
    try:
        cursor = conn.cursor()
        
        # Check for default admin account
        admin_hash = hashlib.md5('admin123'.encode()).hexdigest()
        cursor.execute('''
            SELECT username, email FROM users 
            WHERE username = 'admin' AND password = ? AND is_admin = 1
        ''', (admin_hash,))
        admin_user = cursor.fetchone()
        
        # Check for default test user
        test_hash = hashlib.md5('password123'.encode()).hexdigest()
        cursor.execute('''
            SELECT username, email FROM users 
            WHERE username = 'testuser' AND password = ?
        ''', (test_hash,))
        test_user = cursor.fetchone()
        
        print("🔐 DEFAULT CREDENTIALS CHECK")
        print("=" * 50)
        
        if admin_user:
            print("⚠️  DEFAULT ADMIN ACCOUNT ACTIVE")
            print(f"   Username: {admin_user[0]}")
            print(f"   Password: admin123")
            print(f"   Email: {admin_user[1]}")
            print("   ⚠️  Security Risk: Change default password!")
        else:
            print("✅ Default admin credentials not found or modified")
        
        print()
        
        if test_user:
            print("ℹ️  DEFAULT TEST ACCOUNT ACTIVE")
            print(f"   Username: {test_user[0]}")
            print(f"   Password: password123")
            print(f"   Email: {test_user[1]}")
        else:
            print("✅ Default test user credentials not found or modified")
        
    except Exception as e:
        print(f"❌ Error checking credentials: {e}")
    finally:
        conn.close()

def main():
    """Main function with menu options"""
    print("🏦 CyberSec Bank - User Management Tool")
    print("=" * 50)
    
    while True:
        print("\n📋 Available Options:")
        print("1. 👥 List all users (summary)")
        print("2. 🔍 List users (detailed)")
        print("3. 🔐 Check default credentials")
        print("4. 🚪 Exit")
        
        try:
            choice = input("\n➤ Select option (1-4): ").strip()
            
            if choice == '1':
                print()
                list_all_users()
            elif choice == '2':
                print()
                list_users_detailed()
            elif choice == '3':
                print()
                verify_default_credentials()
            elif choice == '4':
                print("👋 Goodbye!")
                break
            else:
                print("❌ Invalid option. Please choose 1-4.")
                
        except KeyboardInterrupt:
            print("\n\n👋 Goodbye!")
            break
        except Exception as e:
            print(f"❌ Error: {e}")

if __name__ == '__main__':
    main()