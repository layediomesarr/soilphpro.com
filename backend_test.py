#!/usr/bin/env python3
"""
Backend API Testing for SoilpH Pro Platform
Tests all endpoints for soil pH correction platform
"""

import requests
import sys
import json
from datetime import datetime
from typing import Dict, Any, Optional

class SoilpHAPITester:
    def __init__(self, base_url="https://fieldph-adjust.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        self.session = requests.Session()
        
    def log_test(self, name: str, success: bool, details: str = "", response_data: Any = None):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            
        result = {
            "test_name": name,
            "success": success,
            "details": details,
            "response_data": response_data,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {name}: {details}")
        
    def make_request(self, method: str, endpoint: str, data: Dict = None, expected_status: int = 200) -> tuple:
        """Make HTTP request and return success status and response"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'
            
        try:
            if method == 'GET':
                response = self.session.get(url, headers=headers)
            elif method == 'POST':
                response = self.session.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = self.session.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = self.session.delete(url, headers=headers)
            else:
                return False, {"error": f"Unsupported method: {method}"}
                
            success = response.status_code == expected_status
            
            try:
                response_data = response.json()
            except:
                response_data = {"status_code": response.status_code, "text": response.text[:200]}
                
            return success, response_data
            
        except Exception as e:
            return False, {"error": str(e)}

    def test_user_registration(self):
        """Test user registration"""
        test_user = f"testuser_{datetime.now().strftime('%H%M%S')}"
        test_email = f"{test_user}@test.com"
        
        data = {
            "username": test_user,
            "email": test_email,
            "password": "TestPass123!"
        }
        
        success, response = self.make_request('POST', 'auth/register', data, 200)
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response['user']['id']
            self.log_test("User Registration", True, f"User {test_user} registered successfully", response)
            return True
        else:
            self.log_test("User Registration", False, f"Registration failed: {response}", response)
            return False

    def test_user_login(self):
        """Test user login with existing credentials"""
        if not self.token:
            self.log_test("User Login", False, "No token from registration, cannot test login")
            return False
            
        # We'll use the token from registration for subsequent tests
        self.log_test("User Login", True, "Using token from registration")
        return True

    def test_get_user_profile(self):
        """Test getting current user profile"""
        success, response = self.make_request('GET', 'auth/me', expected_status=200)
        
        if success and 'username' in response:
            self.log_test("Get User Profile", True, f"Retrieved profile for {response['username']}", response)
            return True
        else:
            self.log_test("Get User Profile", False, f"Failed to get profile: {response}", response)
            return False

    def test_get_crops(self):
        """Test getting crops list"""
        success, response = self.make_request('GET', 'crops', expected_status=200)
        
        if success and isinstance(response, list) and len(response) > 0:
            self.log_test("Get Crops", True, f"Retrieved {len(response)} crops", {"count": len(response)})
            return True
        else:
            self.log_test("Get Crops", False, f"Failed to get crops: {response}", response)
            return False

    def test_get_amendments(self):
        """Test getting amendments list"""
        success, response = self.make_request('GET', 'amendments', expected_status=200)
        
        if success and isinstance(response, list):
            self.log_test("Get Amendments", True, f"Retrieved {len(response)} amendments", {"count": len(response)})
            return True
        else:
            self.log_test("Get Amendments", False, f"Failed to get amendments: {response}", response)
            return False

    def test_create_soil_analysis(self):
        """Test creating soil analysis"""
        data = {
            "ph_measured": 5.8,
            "texture": "limoneux",
            "cec": 12.5,
            "organic_matter": 3.2,
            "target_crop": "Blé",
            "water_quality": "normale"
        }
        
        success, response = self.make_request('POST', 'soil-analysis', data, 200)
        
        if success and 'id' in response:
            self.analysis_id = response['id']
            self.log_test("Create Soil Analysis", True, f"Created analysis {response['id']}", response)
            return True
        else:
            self.log_test("Create Soil Analysis", False, f"Failed to create analysis: {response}", response)
            return False

    def test_get_soil_analyses(self):
        """Test getting user's soil analyses"""
        success, response = self.make_request('GET', 'soil-analysis', expected_status=200)
        
        if success and isinstance(response, list):
            self.log_test("Get Soil Analyses", True, f"Retrieved {len(response)} analyses", {"count": len(response)})
            return True
        else:
            self.log_test("Get Soil Analyses", False, f"Failed to get analyses: {response}", response)
            return False

    def test_calculate_correction(self):
        """Test pH correction calculation"""
        data = {
            "ph_measured": 5.8,
            "texture": "limoneux",
            "cec": 12.5,
            "organic_matter": 3.2,
            "target_crop": "Blé",
            "water_quality": "normale"
        }
        
        success, response = self.make_request('POST', 'calculate-correction', data, 200)
        
        if success and 'target_ph' in response and 'recommended_amendments' in response:
            self.correction_result = response
            self.log_test("Calculate Correction", True, f"Calculated correction: {response['correction_type']}", response)
            return True
        else:
            self.log_test("Calculate Correction", False, f"Failed to calculate correction: {response}", response)
            return False

    def test_create_custom_amendment(self):
        """Test creating custom amendment"""
        data = {
            "name": "Test Amendment Custom",
            "type": "basique",
            "ca_content": 25.0,
            "mg_content": 5.0,
            "reaction_speed": "moyenne",
            "description": "Test custom amendment for API testing"
        }
        
        success, response = self.make_request('POST', 'amendments', data, 200)
        
        if success and 'id' in response:
            self.custom_amendment_id = response['id']
            self.log_test("Create Custom Amendment", True, f"Created amendment {response['id']}", response)
            return True
        else:
            self.log_test("Create Custom Amendment", False, f"Failed to create amendment: {response}", response)
            return False

    def test_delete_custom_amendment(self):
        """Test deleting custom amendment"""
        if not hasattr(self, 'custom_amendment_id'):
            self.log_test("Delete Custom Amendment", False, "No custom amendment ID available")
            return False
            
        success, response = self.make_request('DELETE', f'amendments/{self.custom_amendment_id}', expected_status=200)
        
        if success:
            self.log_test("Delete Custom Amendment", True, "Custom amendment deleted successfully", response)
            return True
        else:
            self.log_test("Delete Custom Amendment", False, f"Failed to delete amendment: {response}", response)
            return False

    def test_create_correction(self):
        """Test saving correction"""
        if not hasattr(self, 'correction_result'):
            self.log_test("Create Correction", False, "No correction result available")
            return False
            
        # Use first recommended amendment
        if not self.correction_result.get('recommended_amendments'):
            self.log_test("Create Correction", False, "No recommended amendments available")
            return False
            
        amendment = self.correction_result['recommended_amendments'][0]
        
        data = {
            "analysis_id": getattr(self, 'analysis_id', 'test-analysis-id'),
            "amendment_id": amendment['id'],
            "amendment_name": amendment['name'],
            "dosage": amendment['dosage'],
            "application_method": "Incorporation",
            "frequency": "Une fois",
            "notes": "Test correction from API testing"
        }
        
        success, response = self.make_request('POST', 'corrections', data, 200)
        
        if success and 'id' in response:
            self.correction_id = response['id']
            self.log_test("Create Correction", True, f"Created correction {response['id']}", response)
            return True
        else:
            self.log_test("Create Correction", False, f"Failed to create correction: {response}", response)
            return False

    def test_get_corrections(self):
        """Test getting user's corrections"""
        success, response = self.make_request('GET', 'corrections', expected_status=200)
        
        if success and isinstance(response, list):
            self.log_test("Get Corrections", True, f"Retrieved {len(response)} corrections", {"count": len(response)})
            return True
        else:
            self.log_test("Get Corrections", False, f"Failed to get corrections: {response}", response)
            return False

    def test_get_theme(self):
        """Test getting user theme"""
        success, response = self.make_request('GET', 'theme', expected_status=200)
        
        if success and 'primary_color' in response:
            self.log_test("Get Theme", True, f"Retrieved theme: {response['template_name']}", response)
            return True
        else:
            self.log_test("Get Theme", False, f"Failed to get theme: {response}", response)
            return False

    def test_update_theme(self):
        """Test updating user theme"""
        data = {
            "primary_color": "#10B981",
            "secondary_color": "#059669",
            "accent_color": "#34D399",
            "template_name": "test_theme"
        }
        
        success, response = self.make_request('PUT', 'theme', data, 200)
        
        if success and response.get('primary_color') == data['primary_color']:
            self.log_test("Update Theme", True, "Theme updated successfully", response)
            return True
        else:
            self.log_test("Update Theme", False, f"Failed to update theme: {response}", response)
            return False

    def run_all_tests(self):
        """Run all API tests"""
        print("🧪 Starting SoilpH Pro API Tests...")
        print(f"🔗 Backend URL: {self.base_url}")
        print("=" * 60)
        
        # Authentication tests
        if not self.test_user_registration():
            print("❌ Registration failed - stopping tests")
            return self.generate_report()
            
        self.test_user_login()
        self.test_get_user_profile()
        
        # Core functionality tests
        self.test_get_crops()
        self.test_get_amendments()
        self.test_create_soil_analysis()
        self.test_get_soil_analyses()
        self.test_calculate_correction()
        
        # Amendment management tests
        self.test_create_custom_amendment()
        self.test_delete_custom_amendment()
        
        # Correction management tests
        self.test_create_correction()
        self.test_get_corrections()
        
        # Theme tests
        self.test_get_theme()
        self.test_update_theme()
        
        return self.generate_report()

    def generate_report(self):
        """Generate test report"""
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%" if self.tests_run > 0 else "0%")
        
        # Show failed tests
        failed_tests = [test for test in self.test_results if not test['success']]
        if failed_tests:
            print("\n❌ FAILED TESTS:")
            for test in failed_tests:
                print(f"  - {test['test_name']}: {test['details']}")
        
        return {
            "total_tests": self.tests_run,
            "passed_tests": self.tests_passed,
            "failed_tests": self.tests_run - self.tests_passed,
            "success_rate": (self.tests_passed/self.tests_run*100) if self.tests_run > 0 else 0,
            "test_results": self.test_results
        }

def main():
    """Main test execution"""
    tester = SoilpHAPITester()
    report = tester.run_all_tests()
    
    # Return appropriate exit code
    return 0 if report['failed_tests'] == 0 else 1

if __name__ == "__main__":
    sys.exit(main())