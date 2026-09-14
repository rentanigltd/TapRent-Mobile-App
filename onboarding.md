//Register An Account
{{apiUrl}}/auth/register
payload:
{
    "password": "{{password}}",
    "confirm_password": "{{password}}",
    "full_name": "{{$randomFullName}}", // john doe
    "phone_number": "{{phone_number}}", // format should be in +2348123456789
    "email": "{{$randomEmail}}",
    "role": "{{user_role}}", // tenant, landlord, service_provider, agent
    "referral_code": "{{referral_code}}" // optional
}

error response:
{
  "success": false,
  "error": "invalid or unsupported user role"
}

success response: 
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "dummy_jwt_token_here",
    "user": {
      "id": "01a061be-95be-79b5-a7ff-a8caf3dc858a",
      "full_name": "Allen Wolff",
      "email": "Oda_Oberbrunner90@gmail.com",
      "phone_number": "208-393-8425",
      "role": "tenant",
      "referral_code": "REF-BD878ABB",
      "created_at": "2026-09-02T11:51:15.262636701+01:00",
      "updated_at": "2026-09-02T11:51:15.26263674+01:00"
    }
  }
}

//Verify OTP to Phone Number
{{apiUrl}}/auth/phone/verify-otp
payload:
{
    "phone_number": "{{phone_number}}",
    "otp": "{{debug_otp}}"
}

error response:
{
  "success": false,
  "error": "verification code not found or expired"
}

success response:
{
  "success": true,
  "message": "Phone number verified successfully",
  "data": {
    "is_phone_verified": true
  }
}

// Resend OTP to Phone Number
{{apiUrl}}/auth/phone/send-otp
payload:
{
    "phone_number": "{{phone_number}}"
}
error response:
{
  "success": false,
  "error": "verification code not found or expired"
}
success response:
{
  "success": true,
  "message": "Verification code sent successfully",
  "data": {
    "phone_number": "0811547559",
    "expires_in_seconds": 600,
    "debug_otp": "268503"
  }
}

//Login account
{{apiUrl}}/auth/login
payload:
{
    "email": "{{email}}", // tenant, landlord, service_provider, agent
    "password": "{{password}}"
}
error response:
{
  "success": false,
  "error": "invalid email or password"
}
{
  "success": false,
  "error": "Too many requests. Please try again in 49 seconds."
}
success response:
{
  "success": true,
  "message": "Login successful",
  "data": {
    "access_token": "",
    "refresh_token": "9b73dd7d-e258-4d29-8417-4033b1542246-082a5d7a-e76e-4780-9d3d-bff4e209bced",
    "token_type": "Bearer",
    "expires_at": 1788416672,
    "user": {
      "id": "usr_20260901233234",
      "full_name": "Douglas Hammes",
      "email": "Jalyn_Walsh59@gmail.com",
      "phone_number": "494-402-8781",
      "role": "tenant",
      "referral_code": "",
      "profile": {
        "id": "01a062ae-1014-7c90-8cb8-c7e82f4b270c",
        "user_id": "usr_20260901233234",
        "country": "",
        "state": "",
        "lga": "",
        "id_type": "",
        "id_number": "",
        "verification_status": "pending",
        "created_at": "2026-09-02T16:12:49.685373+01:00",
        "updated_at": "2026-09-02T16:13:27.563106+01:00"
      },
      "created_at": "2026-09-01T23:32:34.764934+01:00",
      "updated_at": "2026-09-01T23:32:34.764934+01:00"
    }
  }
}

//Tenant Profile (we are working on tenant only now, the rest are optional until the backend profile there endpoints are ready)
{{apiUrl}}/tenant/profile {GET}
response:
{
  "success": true,
  "message": "Profile loaded successfully",
  "data": {
    "id": "01a062ae-1014-7c90-8cb8-c7e82f4b270c",
    "user_id": "usr_20260901233234",
    "full_name": "Douglas Hammes",
    "email": "Jalyn_Walsh59@gmail.com",
    "phone_number": "494-402-8781",
    "role": "tenant",
    "country": "Nigeria",
    "state": "Lagos",
    "lga": "Agege",
    "id_type": "nin",
    "id_number": "12345678901",
    "national_id": "12345678901",
    "avatar_url": "http://placeimg.com/640/480/abstract",
    "profile_image_url": "http://placeimg.com/640/480/abstract",
    "id_image_url": "http://placeimg.com/640/480",
    "id_scan_url": "http://placeimg.com/640/480",
    "verification_status": "verified",
    "verified_at": "2026-09-04T11:35:23.845652+01:00",
    "created_at": "2026-09-02T16:12:49.685373+01:00",
    "updated_at": "2026-09-04T11:35:23.845802+01:00"
  }
}

//Landlord Profile
{{apiUrl}}/landlord/profile {GET}

//service_provider Profile
{{apiUrl}}/service-provider/profile {GET}

//agent Profile
{{apiUrl}}/agent/profile {GET}