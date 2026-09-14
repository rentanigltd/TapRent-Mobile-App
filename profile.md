//GET GENERAL PROFILE OPERATION
{{apiUrl}}/user/profile
{
    "success": true,
    "message": "User profile retrieved successfully",
    "data": {
        "id": "01a09f7a-0723-77b9-a3f1-6a5ba54250ee",
        "full_name": "Agwu Ezekiel Opeyemi",
        "email": "AgwuEzekieldevs@gmail.com",
        "phone_number": "+2347071341267",
        "active_role": "tenant",
        "referral_code": "REF-E359BD0E",
        "is_phone_verified": false,
        "kyc": {
            "id": "01a09f7a-0854-7ab5-b9b6-fa60590ca996",
            "user_id": "01a09f7a-0723-77b9-a3f1-6a5ba54250ee",
            "country": "",
            "state": "",
            "lga": "",
            "id_type": "",
            "id_number": "",
            "verification_status": "unverified",
            "created_at": "2026-09-14T10:32:50.221601Z",
            "updated_at": "2026-09-14T10:32:50.221601Z"
        },
        "active_profile": {
            "created_at": "2026-09-14T10:32:50.513731Z",
            "employment_status": "",
            "id": "01a09f7a-0978-7eb9-b9ce-bb609f92a696",
            "monthly_income_range": "",
            "updated_at": "2026-09-14T10:32:50.513731Z",
            "user_id": "01a09f7a-0723-77b9-a3f1-6a5ba54250ee"
        },
        "personas": {
            "has_tenant_profile": true,
            "has_landlord_profile": false,
            "has_agent_profile": false,
            "has_service_provider_profile": false
        },
        "created_at": "2026-09-14T10:32:49.699507Z",
        "updated_at": "2026-09-14T10:32:49.699507Z"
    }
}

// UPDATE PROFILE KYC INFORMATION {GENERAL}
{{apiUrl}}/user/profile
payload: 
{
    "country": "Nigeria",
    "state": "Edo",
    "lga": "Ikpoba-okha",
    "id_type": "nin", // bvn, nin, international_passport, driver_license
    "id_number": "12345678901",
    "id_image_url": "{{$randomImageUrl}}",
    "avatar_url": "{{$randomAbstractImage}}"
}
sucess response:
{
  "success": true,
  "message": "User profile updated successfully",
  "data": {
    "id": "01a062ae-1014-7c90-8cb8-c7e82f4b270c",
    "user_id": "usr_20260901233234",
    "country": "Nigeria",
    "state": "Lagos",
    "lga": "Agege",
    "id_type": "nin",
    "id_number": "12345678901",
    "id_image_url": "http://placeimg.com/640/480",
    "avatar_url": "http://placeimg.com/640/480/abstract",
    "verification_status": "pending",
    "created_at": "2026-09-02T16:12:49.685373+01:00",
    "updated_at": "2026-09-02T16:47:39.481454+01:00"
  }
}

//Update Tenant Profile
{{apiUrl}}/tenant/profile
payload:
{
    "employment_status": "Business mogul",
    "monthly_income_range": "10000",
    "credit_score": 90, // optional
    "emergency_contact": {
        "name": "{{$randomFullName}}",
        "relationship": "sibling",
        "phone_number": "{{$randomPhoneNumber}}",
        "email": "{{$randomEmail}}"
    }, // optional
    "guarantor_info": {
        "name": "{{$randomFullName}}",
        "relationship": "sibling",
        "phone_number": "{{$randomPhoneNumber}}",
        "email": "{{$randomEmail}}",
        "address": "{{$randomStreetAddress}}",
        "employer": "{{$randomFullName}}"
    } //optional
}
sucess response:
{
  "success": true,
  "message": "Tenant profile saved successfully",
  "data": {
    "id": "01a087ea-71ef-7d75-9e14-eb8e54feac19",
    "user_id": "01a080bd-0a82-7e5b-8f4f-2391e31cdcfa",
    "full_name": "Josh Hoppe",
    "email": "Delbert_Volkman@hotmail.com",
    "phone_number": "483-824-8808",
    "employment_status": "civil servant",
    "monthly_income_range": "1000",
    "credit_score": 88,
    "emergency_contact": {
      "name": "Neil Murray",
      "relationship": "sibling",
      "phone_number": "446-776-2731",
      "email": "Tianna_McLaughlin89@hotmail.com"
    },
    "guarantor_info": {
      "name": "Mrs. Erika Bins",
      "relationship": "sibling",
      "phone_number": "673-880-0368",
      "email": "Dee.Watsica15@yahoo.com",
      "address": "01835 Reichert Forks",
      "employer": "Ramon Wunsch"
    },
    "created_at": "2026-09-09T21:44:43.888793+01:00",
    "updated_at": "2026-09-09T21:54:53.427813+01:00"
  }
}