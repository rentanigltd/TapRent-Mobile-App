# Inspection Availability, Booking & Postgres-Backed Background Tasks Documentation

This document describes the design, database architecture, background worker subsystem, multi-party notification matrix, and REST API contracts for the **Property Inspection Subsystem** in the Renta backend.

---

## 1. Overview & Business Requirements

1. **Range-Based Availability Generation**:
   - Landlords and assigned listing agents can define broad availability windows (e.g. `09:00` to `15:00` with 30-minute intervals).
   - The backend automatically slices the window into discrete, non-overlapping `inspection_slots`.
2. **Crash-Resilient Background Tasks (PostgreSQL Transactional Outbox)**:
   - When an inspection is booked or cancelled, the event is saved to a persistent `job_queue` table in the **exact same ACID database transaction (`tx`)** as the booking.
   - If a Docker container restarts or redeploys, in-flight jobs are not lost; background workers immediately resume and process pending jobs upon reboot using PostgreSQL's `SELECT ... FOR UPDATE SKIP LOCKED`.
3. **Multi-Party Notification Dispatch**:
   - When a slot is booked, three parties are automatically alerted:
     - **Tenant**: Booking confirmation, scheduled time, and showing instructions.
     - **Landlord (Host/Owner)**: Real-time alert that a tenant scheduled an inspection.
     - **Assigned Agent**: Assignment alert to host the inspection on behalf of the landlord.
4. **Concurrency & Double-Booking Prevention**:
   - Slot booking employs atomic conditional updates:
     ```sql
     UPDATE inspection_slots
     SET status = 'booked', updated_at = NOW()
     WHERE id = $1 AND status = 'available';
     ```
   - If two tenants attempt to book the exact same slot simultaneously, only one succeeds; the second receives a clean `409 Conflict` error (`"inspection slot is no longer available or has already been booked"`).
5. **Agent ID Verification**:
   - Listings can be assigned an `agent_id` referencing the `users` table.
   - When assigned, the system verifies that the user exists and holds the role `agent`, `landlord`, or `admin`.
   - The assigned agent is automatically granted management privileges over inspection slots and bookings for that property.

---

## 2. Database Schema (Migration `000008`)

```sql
-- 1. Add agent_id to properties table
ALTER TABLE properties ADD COLUMN IF NOT EXISTS agent_id VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_properties_agent_id ON properties(agent_id);

-- 2. Inspection Slots Table
CREATE TABLE IF NOT EXISTS inspection_slots (
    id VARCHAR(64) PRIMARY KEY,
    property_id VARCHAR(64) NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    slot_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'booked', 'blocked', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_property_slot_time UNIQUE (property_id, slot_date, start_time)
);

CREATE INDEX IF NOT EXISTS idx_inspection_slots_property_date ON inspection_slots(property_id, slot_date);
CREATE INDEX IF NOT EXISTS idx_inspection_slots_status ON inspection_slots(status);

-- 3. Inspection Bookings / Log Table
CREATE TABLE IF NOT EXISTS inspection_bookings (
    id VARCHAR(64) PRIMARY KEY,
    slot_id VARCHAR(64) NOT NULL REFERENCES inspection_slots(id) ON DELETE CASCADE,
    property_id VARCHAR(64) NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    tenant_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    host_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    agent_id VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled', 'rescheduled', 'no_show')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. In-App Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(64) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Persistent Background Job Queue (Transactional Outbox)
CREATE TABLE IF NOT EXISTS job_queue (
    id VARCHAR(64) PRIMARY KEY,
    queue_name VARCHAR(50) NOT NULL DEFAULT 'default',
    task_type VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    run_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    attempts INT NOT NULL DEFAULT 0,
    max_attempts INT NOT NULL DEFAULT 5,
    last_error TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

## 3. Background Task Architecture

```
[ HTTP Request: POST /api/v1/properties/{id}/inspections ]
                            |
                            v
               +--------------------------+
               |  PostgreSQL Transaction  |
               |                          |
               | 1. UPDATE slot: booked   |
               | 2. INSERT booking        |
               | 3. INSERT INTO job_queue |
               +--------------------------+
                            |
                 (Committed to Disk)
                            |
             +--------------+--------------+
             |                             |
    [ Immediate HTTP 201 ]        [ WorkerPool Goroutine ]
                                           |
                                  SELECT ... FOR UPDATE
                                       SKIP LOCKED
                                           |
                                           v
                              +--------------------------+
                              |   Notification Service   |
                              | - Tenant Notification    |
                              | - Landlord Notification  |
                              | - Agent Notification     |
                              +--------------------------+
                                           |
                               UPDATE job_queue: completed
```

---

## 4. API Reference

### 4.1 Batch Generate Inspection Slots (Range-Based)
**Endpoint:** `POST /api/v1/properties/{id}/inspection-slots/batch`  
**Authorization:** Bearer JWT (`landlord`, `agent`, or `admin`)

**Request Body:**
```json
{
  "date": "2026-09-15",
  "start_time": "09:00",
  "end_time": "15:00",
  "slot_duration_minutes": 30,
  "break_duration_minutes": 0
}
```

**Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Inspection slots generated successfully",
  "data": {
    "property_id": "prop_99",
    "date": "2026-09-15",
    "count": 12,
    "slots": [
      {
        "id": "slot_01",
        "property_id": "prop_99",
        "slot_date": "2026-09-15",
        "start_time": "09:00",
        "end_time": "09:30",
        "status": "available"
      },
      {
        "id": "slot_02",
        "property_id": "prop_99",
        "slot_date": "2026-09-15",
        "start_time": "09:30",
        "end_time": "10:00",
        "status": "available"
      }
    ]
  }
}
```

---

### 4.2 Query Availability for a Property & Date
**Endpoint:** `GET /api/v1/properties/{id}/inspection-availability?date=YYYY-MM-DD`  
**Authorization:** Public / Authenticated

**Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Inspection availability retrieved successfully",
  "data": {
    "property_id": "prop_99",
    "date": "2026-09-15",
    "total_slots": 12,
    "available_slots": 11,
    "slots": [
      {
        "id": "slot_01",
        "property_id": "prop_99",
        "slot_date": "2026-09-15",
        "start_time": "09:00",
        "end_time": "09:30",
        "status": "available"
      },
      {
        "id": "slot_02",
        "property_id": "prop_99",
        "slot_date": "2026-09-15",
        "start_time": "09:30",
        "end_time": "10:00",
        "status": "booked"
      }
    ]
  }
}
```

---
data_log_monday_2026_09_07_10_50_32.txt

### 4.3 Book an Inspection
**Endpoint:** `POST /api/v1/properties/{id}/inspections`  
**Authorization:** Bearer JWT (`tenant`)

**Request Body:**
```json
{
  "slot_id": "slot_01",
  "notes": "Will be attending with my partner"
}
```

**Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Inspection scheduled successfully",
  "data": {
    "booking": {
      "id": "book_abc123",
      "slot_id": "slot_01",
      "property_id": "prop_99",
      "tenant_id": "user_tenant",
      "host_id": "user_landlord",
      "agent_id": "user_agent",
      "status": "confirmed",
      "notes": "Will be attending with my partner",
      "created_at": "2026-09-08T08:30:00Z"
    },
    "slot": {
      "id": "slot_01",
      "slot_date": "2026-09-15",
      "start_time": "09:00",
      "end_time": "09:30",
      "status": "booked"
    },
    "property": {
      "id": "prop_99",
      "listing_id": "APT-2026-001",
      "property_description": "Luxury 2 Bedroom Flat in Lekki Phase 1"
    },
    "tenant": {
      "id": "user_tenant",
      "full_name": "Tunde Bakare",
      "email": "tunde@example.com",
      "phone_number": "+2348011111111"
    },
    "host": {
      "id": "user_landlord",
      "full_name": "Chief Adeleke",
      "email": "adeleke@example.com",
      "phone_number": "+2348022222222"
    },
    "agent": {
      "id": "user_agent",
      "full_name": "Realtor Emeka",
      "email": "emeka@realty.ng",
      "phone_number": "+2348033333333"
    }
  }
}
```

---

### 4.4 List User Inspections
**Endpoint:** `GET /api/v1/inspections?page=1&limit=20`  
**Authorization:** Bearer JWT  
*(Tenants see their bookings; Landlords see bookings on properties they own; Agents see bookings on listings they manage)*.

---

### 4.5 Cancel an Inspection
**Endpoint:** `POST /api/v1/inspections/{id}/cancel`  
**Authorization:** Bearer JWT (`tenant`, `landlord`, `agent`, or `admin`)

**Request Body (Optional):**
```json
{
  "reason": "Lagos traffic delay; unable to make it today."
}
```

**Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Inspection cancelled successfully",
  "data": {
    "booking_id": "book_abc123",
    "status": "cancelled"
  }
}
```
*(Releases the slot back to `available` status, records `cancelled_by` and `cancellation_reason`, and dispatches outbox alerts to all parties)*.

---

### 4.6 Reschedule an Inspection (Atomic Slot Swap)
**Endpoint:** `POST /api/v1/inspections/{id}/reschedule`  
**Authorization:** Bearer JWT (`tenant`, `landlord`, `agent`, or `admin`)

**Request Body:**
```json
{
  "new_slot_id": "slot_02",
  "reason": "Need later afternoon appointment"
}
```

**Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Inspection rescheduled successfully",
  "data": {
    "booking": {
      "id": "book_abc123",
      "slot_id": "slot_02",
      "property_id": "prop_99",
      "tenant_id": "user_tenant",
      "host_id": "user_landlord",
      "agent_id": "user_agent",
      "status": "confirmed",
      "rescheduled_count": 1,
      "reschedule_reason": "Need later afternoon appointment",
      "tenant_confirmed": false,
      "host_confirmed": false
    },
    "slot": {
      "id": "slot_02",
      "slot_date": "2026-09-15",
      "start_time": "14:00",
      "end_time": "14:30",
      "status": "booked"
    }
  }
}
```
*(Releases previous slot to `available`, claims new slot to `booked`, resets confirmation flags, and dispatches `inspection.rescheduled` outbox notifications)*.

---

### 4.7 Dual Confirmation Lifecycle (Showing Sign-off)

#### Tenant Attendance Confirmation
**Endpoint:** `POST /api/v1/inspections/{id}/confirm-tenant`  
**Authorization:** Bearer JWT (`tenant`)

**Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Inspection attendance confirmed by tenant",
  "data": {
    "booking": {
      "id": "book_abc123",
      "tenant_confirmed": true,
      "host_confirmed": false,
      "status": "confirmed"
    }
  }
}
```

#### Host / Agent Attendance Confirmation
**Endpoint:** `POST /api/v1/inspections/{id}/confirm-host`  
**Authorization:** Bearer JWT (`landlord`, `agent`, or `admin`)

**Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Inspection confirmed by both parties and marked as completed",
  "data": {
    "booking": {
      "id": "book_abc123",
      "tenant_confirmed": true,
      "host_confirmed": true,
      "status": "completed"
    }
  }
}
```
*(When both parties confirm, status automatically transitions to `completed`, unlocking the 1–10 Inventory Log and Verified Reviews)*.

---

### 4.8 Inspection Inventory Log (1–10 Listing Accuracy & Amenity Verification)

#### Submit Inventory Log (Tenant Only)
**Endpoint:** `POST /api/v1/inspections/{id}/inventory-log`  
**Authorization:** Bearer JWT (`tenant`)  
*(Requires `tenant_confirmed: true` or `status: completed`)*.

**Request Body:**
```json
{
  "accuracy_score": 8,
  "checklist": {
    "running_water": true,
    "dedicated_prepaid_meter": true,
    "tiled_floors": true,
    "security_guard": true,
    "dedicated_parking": false
  },
  "review": "The apartment is clean and matches the pictures, but parking is on the street rather than dedicated within the gate."
}
```

**Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Inspection inventory log recorded successfully",
  "data": {
    "id": "inv_9a8b7c",
    "booking_id": "book_abc123",
    "property_id": "prop_99",
    "tenant_id": "user_tenant",
    "accuracy_score": 8,
    "checklist": {
      "running_water": true,
      "dedicated_prepaid_meter": true,
      "tiled_floors": true,
      "security_guard": true,
      "dedicated_parking": false
    },
    "review": "The apartment is clean and matches the pictures, but parking is on the street rather than dedicated within the gate.",
    "created_at": "2026-09-15T16:00:00Z"
  }
}
```

#### Query Property Accuracy Reports & Community Inventory Feed (Public)
**Endpoint:** `GET /api/v1/properties/{id}/inventory-logs`  
**Authorization:** Public / Authenticated

**Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Property inspection inventory logs retrieved successfully",
  "data": {
    "property_id": "prop_99",
    "average_accuracy_score": 8.5,
    "total_inspections_logged": 4,
    "checklist_breakdown": {
      "running_water": 100.0,
      "dedicated_prepaid_meter": 75.0,
      "dedicated_parking": 25.0,
      "security_guard": 100.0
    },
    "logs": [
      {
        "id": "inv_9a8b7c",
        "booking_id": "book_abc123",
        "property_id": "prop_99",
        "tenant_id": "user_tenant",
        "tenant_name": "Tunde B.",
        "accuracy_score": 8,
        "checklist": {
          "running_water": true,
          "dedicated_prepaid_meter": true,
          "dedicated_parking": false
        },
        "review": "Clean flat, but street parking only.",
        "created_at": "2026-09-15T16:00:00Z"
      }
    ]
  }
}
```

---

### 4.9 List User Notifications
**Endpoint:** `GET /api/v1/notifications?page=1&limit=20`  
**Authorization:** Bearer JWT

**Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Notifications retrieved successfully",
  "data": {
    "notifications": [
      {
        "id": "notif_001",
        "user_id": "user_landlord",
        "title": "New Inspection Scheduled",
        "message": "A prospective tenant booked an inspection for APT-2026-001 on 2026-09-15 from 09:00 to 09:30.",
        "entity_type": "inspection",
        "entity_id": "book_abc123",
        "is_read": false,
        "created_at": "2026-09-08T08:30:01Z"
      }
    ],
    "pagination": {
      "current_page": 1,
      "per_page": 20,
      "total_records": 1,
      "total_pages": 1,
      "has_next": false,
      "has_prev": false
    }
  }
}
```
