#!/usr/bin/env python3
"""
Quick User List Script
======================
Simple command-line tool to list users from the vulnerable webapp database.
Usage: python3 quick_list_users.py [--detailed] [--admins-only]
"""

import sqlite3
import os
import sys
import argparse

def list_users(detailed=False, admins_only=False):
    """List users from the database"""
    db_path = 'vulnerable_app.db'
    
    if not os.path.exists(db_path):
        print(f"Error: Database file '{db_path}' not found!")
        print("Make sure you're in the vulnerable-app directory and the app has been initialized.")
        return False
    
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Build query based on options
        query = 'SELECT id, username, email, is_admin, profile FROM users'
        if admins_only:
            query += ' WHERE is_admin = 1'
        query += ' ORDER BY id'
        
        cursor.execute(query)
        users = cursor.fetchall()
        
        if not users:
            print("No users found.")
            return True
        
        if detailed:
            # Detailed output
            for user in users:
                user_id, username, email, is_admin, profile = user
                print(f"ID: {user_id}")
                print(f"Username: {username}")
                print(f"Email: {email}")
                print(f"Admin: {'Yes' if is_admin else 'No'}")
                print(f"Profile: {profile if profile else '(none)'}")
                print("-" * 30)
        else:
            # Simple table output
            print(f"{'ID':<4} {'Username':<15} {'Email':<25} {'Admin'}")
            print("-" * 50)
            for user in users:
                user_id, username, email, is_admin, profile = user
                admin_status = "Yes" if is_admin else "No"
                print(f"{user_id:<4} {username:<15} {email:<25} {admin_status}")
        
        print(f"\nTotal: {len(users)} user(s)")
        
        conn.close()
        return True
        
    except Exception as e:
        print(f"Error: {e}")
        return False

def main():
    parser = argparse.ArgumentParser(description='List users from vulnerable webapp database')
    parser.add_argument('--detailed', '-d', action='store_true', 
                       help='Show detailed user information')
    parser.add_argument('--admins-only', '-a', action='store_true',
                       help='Show only admin users')
    
    args = parser.parse_args()
    
    success = list_users(detailed=args.detailed, admins_only=args.admins_only)
    sys.exit(0 if success else 1)

if __name__ == '__main__':
    main()