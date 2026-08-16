# Society Hub Connect

Act as a world-class Product Designer, UX Designer, and Mobile UI Designer.

Design a stunning, premium, modern, mobile-first website for an offline curated dating platform.

Below is a **master prompt** you can paste into Lovable, Bolt, v0, Cursor, Claude Code, or another AI UI builder. It is intentionally detailed so the generated system doesn't miss the roles, workflows, permissions, or localStorage requirement.

# Build a Complete Society Management System — Anupam Apartment

Build a **production-quality, modern, mobile-first Society Management System** for an apartment complex named **“Anupam Apartment”**.

The application should feel like a **premium mobile application**, even when opened on desktop. The UI must be responsive across mobile, tablet, and desktop, but **mobile-first design is mandatory**.

## 1. Core Requirement

Create a complete society/apartment management platform with separate dashboards and permissions for:

1. **Admin**
2. **Supervisor**
3. **Guard**
4. **Broker**
5. **Owner**
6. **Rent/Tenant Member**

The system must support:

* Resident registration
* Owner management
* Tenant/rent-member management
* Broker management
* Guard management
* Supervisor management
* Flat management
* Family/member management
* Aadhaar/document management
* Rent agreement management
* Vehicle management
* Resident move-in / move-out management
* Visitor/security searching
* Ticket/complaint management
* Internal chat
* Notifications
* Profile management
* Dashboard analytics
* Role-based access
* LocalStorage-based persistence

### IMPORTANT

There is **NO REAL BACKEND for this version**.

Every feature must work using:

* `localStorage`
* Mock/demo data
* Client-side state management

Do NOT create fake API calls that pretend to work.

The application should behave like a real product from the user's perspective, but all data should be stored locally for now.

Structure the code so that a real backend/API can easily replace localStorage later.

---

# 2. Brand & Visual Identity

Application name:

**Anupam Apartment**

Create a premium apartment-management visual identity.

The design should feel:

* Modern
* Professional
* Trustworthy
* Secure
* Clean
* Premium
* Minimal
* Easy to understand
* Suitable for Indian apartment/society management

Avoid making it look like a generic admin template.

Use:

* Beautiful cards
* Rounded corners
* Subtle shadows
* Clean typography
* Proper spacing
* Modern icons
* Status badges
* Bottom navigation on mobile
* Sidebar navigation on desktop
* Smooth transitions
* Empty states
* Loading states
* Confirmation dialogs
* Toast notifications
* Modern forms
* Search interfaces
* Filter chips
* Responsive tables/cards

Use a sophisticated color system appropriate for a residential society.

---

# 3. Stunning Landing Page

Create a **beautiful, premium landing page** for Anupam Apartment.

The landing page should include:

### Hero Section

Large heading:

**Anupam Apartment**

Subheading:

**Smart. Secure. Connected.**

Supporting text explaining that Anupam Apartment provides secure resident management, visitor management, communication, complaints, vehicles, and society administration in one platform.

Include:

* Login button
* Resident Login
* Staff Login
* Beautiful apartment visual/illustration
* Modern animated background
* Trust/security visual indicators

### Features Section

Show attractive cards for:

* Secure Resident Management
* Smart Security
* Vehicle Management
* Digital Documents
* Complaint Management
* Community Chat
* Owner & Tenant Management
* Society Administration

### Security Section

Highlight:

* Resident verification
* Aadhaar/document records
* Secure access
* Vehicle verification
* Guard-assisted search
* Role-based permissions

### Community Section

Explain that owners, tenants, guards, supervisors, brokers and administrators can work together through one centralized platform.

### CTA

**Welcome to Anupam Apartment**

Buttons:

* Login
* Resident Registration
* Contact Management

### Footer

Include:

* Anupam Apartment
* Quick links
* Login
* Contact
* Privacy
* Terms
* Society information

---

# 4. Authentication

Create a modern authentication system.

Login screen should support:

* Email
* Password
* Remember me
* Forgot password UI
* Login button

For demo purposes, authentication should use localStorage.

Create demo users for every role.

Example:

Admin:
`admin@anupamapartment.com`

Supervisor:
`supervisor@anupamapartment.com`

Guard:
`guard@anupamapartment.com`

Broker:
`broker@anupamapartment.com`

Owner:
`owner@anupamapartment.com`

Tenant:
`tenant@anupamapartment.com`

Use demo passwords.

After login, redirect the user to the appropriate role dashboard.

Persist login state in localStorage.

---

# 5. Role-Based Access Control

Implement frontend role-based permissions.

## ADMIN

Admin has complete access.

Admin can:

* View all owners
* View all tenants
* View all family members
* View all flats
* View all vehicles
* View all guards
* View all supervisors
* View all brokers
* View all tickets
* View all chats
* View resident documents
* Add users
* Edit users
* Delete/deactivate users
* Register residents
* Manage owners
* Manage tenants
* Manage flats
* Manage vehicles
* Manage staff
* Manage tickets
* Manage announcements
* Search residents
* Search vehicles
* View resident history
* Mark residents as moved out
* View analytics

---

# 6. OWNER PORTAL

Create a dedicated Owner dashboard.

Owner should be able to:

### Dashboard

Show:

* Flat number
* Owner name
* Family members
* Vehicles
* Active tenants
* Pending tickets
* Notifications
* Recent activity

### Owner Profile

Owner can view/update:

* Full name
* Profile photo
* Email
* Phone
* Address
* Flat number
* Aadhaar/document
* Ownership information

### Family Members

Owner can:

* Add family member
* Edit family member
* Remove family member
* Upload image
* Add Aadhaar details/document
* Specify relationship

Example:

* Father
* Mother
* Spouse
* Son
* Daughter
* Other

### Vehicles

Owner can:

* Add vehicle
* Edit vehicle
* Delete vehicle

Vehicle fields:

* Vehicle type
* Vehicle number
* Brand
* Model
* Color
* RC/document
* Vehicle image

Vehicle types:

* Car
* Bike
* Scooter
* Other

### Tenant Information

Owner can view current tenant information associated with their flat.

---

# 7. TENANT / RENT MEMBER PORTAL

Create a dedicated tenant dashboard.

Tenant profile should contain:

* Full name
* Profile image
* Email
* Mobile
* Flat number
* Rent amount
* Move-in date
* Move-out date
* Rent agreement
* Aadhaar/document
* Owner details

### Family Members

Tenant can view/manage permitted family members.

Each member should have:

* Name
* Relationship
* Image
* Aadhaar/document

### Vehicles

Tenant can:

* Add vehicle
* Edit vehicle
* Remove vehicle

### Tickets

Tenant can:

* Create ticket
* View tickets
* Add comments
* Track ticket status

### Chat

Tenant can participate in authorized society chat.

---

# 8. BROKER PORTAL

Create a dedicated Broker dashboard.

Broker is responsible for registering tenants/residents.

Broker should be able to:

### Register New Tenant

Form should contain:

#### Personal Details

* Full name
* Profile photo
* Email
* Mobile number
* Date of birth
* Gender
* Current address
* Permanent address

#### Flat Details

* Flat number
* Floor
* Building/tower
* Owner name
* Owner contact
* Rent amount
* Security deposit
* Move-in date

#### Aadhaar

* Aadhaar number
* Aadhaar document/image upload

IMPORTANT:

Do not expose full Aadhaar numbers unnecessarily in UI.

Display masked Aadhaar wherever possible:

`XXXX-XXXX-1234`

#### Rent Agreement

Allow:

* Upload agreement
* Agreement number
* Start date
* End date
* Rent amount
* Deposit

#### Family Members

Broker must be able to add all people who will live in the flat.

For every family/member:

* Full name
* Relationship
* Photo
* Aadhaar/document
* Mobile number

### Owner Verification

Before giving a flat for rent, broker must update/verify owner details.

Owner fields:

* Owner name
* Owner phone
* Email
* Flat number
* Owner address
* Ownership proof
* Owner approval/status

Show a clear verification status:

* Pending
* Verified
* Rejected

### Complete Registration

After tenant registration:

* Create tenant account
* Generate credentials
* Save account locally
* Show success screen

Simulate sending an email containing:

* Welcome message
* Email
* Temporary password
* Login URL

Since there is no backend/email service, create a **mock email preview screen** rather than actually sending an email.

---

# 9. MOVE-OUT / LEFT PROCESS

Broker/Admin/Supervisor with appropriate permission must be able to mark a tenant as:

**LEFT**

When marking a resident as left, show confirmation modal.

Capture:

* Move-out date
* Reason
* Remarks
* Final meter reading if required
* Notes

After marking LEFT:

* Resident becomes inactive
* Their vehicles become inactive
* Their access should be restricted
* Their historical data must remain available
* Do NOT permanently delete historical records

Resident status:

* Active
* Notice Period
* Left
* Blocked

Provide resident history.

---

# 10. GUARD PORTAL

The Guard interface should be **extremely simple and fast**.

Guards need to search residents quickly.

Main screen should have a huge search box:

**Search resident, vehicle, or flat number**

Guard can search using:

### Resident Name

Example:

`Rahul Sharma`

### Vehicle Number

Example:

`RJ14AB1234`

### Flat Number

Example:

`A-204`

Search results should show:

* Resident name
* Photo
* Flat number
* Owner name
* Resident type
* Phone
* Family members
* Vehicle details
* Resident status

Vehicle search should show:

* Vehicle number
* Vehicle type
* Owner/resident name
* Flat number
* Phone
* Vehicle image
* Status

### Guard should NOT have unrestricted editing access.

Guard primarily gets:

* Search
* View
* Security verification

---

# 11. SUPERVISOR PORTAL

Supervisor should have more visibility than guards.

Supervisor can:

* Search residents
* Search vehicles
* Search flats
* View resident details
* View family members
* View owner details
* View tenant details
* View resident history
* View guards
* View guard list
* View guard activity
* View tickets
* View society information

Supervisor can see:

**All Guards**

Display:

* Guard name
* Profile image
* Phone
* Shift
* Status
* Assigned location
* Last active
* Current status

Guard status:

* Active
* On Duty
* Off Duty
* Inactive

---

# 12. ADMIN DASHBOARD

Create a powerful admin dashboard.

Top-level statistics:

* Total Flats
* Occupied Flats
* Vacant Flats
* Total Owners
* Total Tenants
* Total Family Members
* Total Vehicles
* Active Guards
* Active Supervisors
* Active Brokers
* Open Tickets

Create visual charts:

* Occupancy
* Owners vs Tenants
* Vehicle distribution
* Tickets by status
* Monthly registrations

Use beautiful responsive charts.

---

# 13. FLAT MANAGEMENT

Admin should be able to manage flats.

Flat fields:

* Flat number
* Building/Tower
* Floor
* Type
* Area
* Owner
* Occupancy status
* Current tenant
* Status

Flat statuses:

* Owner Occupied
* Rented
* Vacant
* Under Maintenance

Flat details page should show:

* Owner
* Current tenant
* Previous tenants
* Family members
* Vehicles
* Documents
* History

---

# 14. VEHICLE MANAGEMENT

Create centralized vehicle management.

Every vehicle should have:

* Vehicle number
* Owner/resident
* Flat number
* Vehicle type
* Brand
* Model
* Color
* Image
* RC/document
* Status

Vehicle status:

* Active
* Inactive
* Sold
* Removed

Admin can view all vehicles.

Guards can search vehicles.

Owners and tenants can manage their own vehicles.

---

# 15. MEMBER MANAGEMENT

Create a centralized member database.

Every member should contain:

* Name
* Image
* Relationship
* Resident type
* Flat number
* Owner/tenant
* Phone
* Aadhaar/document
* Status

Provide:

* Search
* Filter
* Sort
* View
* Edit based on permission

---

# 16. DOCUMENT MANAGEMENT

Create a document section for:

* Aadhaar
* Rent agreement
* Ownership proof
* Vehicle RC
* Other documents

Documents should show:

* Document type
* Uploaded date
* Owner
* Status
* Preview
* Download UI
* Replace document

For demo/localStorage implementation, files can be represented using local object URLs or base64 where practical.

Do not expose sensitive document data unnecessarily.

---

# 17. TICKET / COMPLAINT MANAGEMENT

Create a complete ticket management system.

Residents can create tickets.

Ticket fields:

* Title
* Description
* Category
* Priority
* Attachments
* Flat number
* Created date

Categories:

* Maintenance
* Electrical
* Plumbing
* Security
* Cleaning
* Parking
* Water
* Other

Priority:

* Low
* Medium
* High
* Urgent

Status:

* Open
* In Progress
* Waiting for Resident
* Resolved
* Closed

### Resident

Can:

* Create ticket
* View ticket
* Add comment
* View status
* Close ticket if permitted

### Admin

Can:

* View all tickets
* Assign ticket
* Add comments
* Change priority
* Change status
* Resolve ticket
* Close ticket

### Supervisor

Can view/manage tickets according to permission.

Create a beautiful ticket detail page with a timeline:

Created → Assigned → In Progress → Comment → Resolved → Closed

---

# 18. CHAT SYSTEM

Create an internal chat system.

Chat should support:

### Owner Community

All owners can communicate.

### Tenant Community

All rent members/tenants can communicate.

### Administrative Chat

Admin + Supervisor + Guards + Brokers.

### Direct Chat

Allow authorized users to send direct messages.

Chat UI should look like a modern mobile messaging application.

Include:

* Conversation list
* Search
* Unread count
* Message bubbles
* Timestamp
* Online status
* Attachments UI
* Emoji button
* Message input
* Send button

For localStorage:

Persist messages locally.

Simulate online/offline status.

---

# 19. NOTIFICATIONS

Create notification center.

Notifications can include:

* New ticket
* Ticket resolved
* New tenant registration
* Vehicle updated
* Document uploaded
* Resident moved out
* New announcement
* New chat message

Show:

* Unread count
* Read/unread state
* Notification timestamp
* Notification category

Persist notifications using localStorage.

---

# 20. SEARCH

Create a global search experience.

Admin/Supervisor/Guard should be able to search:

* Resident name
* Tenant name
* Owner name
* Vehicle number
* Flat number
* Phone number

Search should return categorized results.

Example:

**Residents**

Rahul Sharma — Flat A-204

**Vehicles**

RJ14AB1234 — Rahul Sharma

**Flat**

A-204 — Rahul Sharma

Make search extremely fast and mobile friendly.

---

# 21. ADMIN USER MANAGEMENT

Admin can manage:

### Guards

* Add
* Edit
* Activate
* Deactivate
* Assign shift

### Supervisors

* Add
* Edit
* Activate
* Deactivate

### Brokers

* Add
* Edit
* Activate
* Deactivate

### Owners

* Add
* Edit
* Activate
* Deactivate

### Tenants

* Add
* Edit
* Activate
* Mark Left
* Deactivate

---

# 22. PROFILE & SETTINGS

Every logged-in user should have:

* Profile
* Change password UI
* Notification preferences
* Logout
* Account status

Admin settings should additionally include:

* Society information
* Flat configuration
* User management
* Permissions
* Notification settings

---

# 23. MOBILE UX

This is extremely important.

The application must be designed **mobile-first**.

On mobile:

Use:

* Bottom navigation
* Floating action buttons
* Large touch targets
* Swipe-friendly cards
* Mobile sheets/modals
* Full-screen forms
* Sticky search
* Sticky action buttons

Do NOT simply shrink a desktop dashboard.

The mobile UI should feel like a native Android/iOS application.

For example:

Bottom navigation:

**Home | Search | Tickets | Chat | Profile**

For Guard:

**Search | Residents | Vehicles | Profile**

For Owner/Tenant:

**Home | Tickets | Chat | Vehicles | Profile**

For Admin:

**Dashboard | Search | Tickets | Chat | More**

---

# 24. DESKTOP UX

On desktop:

Use:

* Left sidebar
* Top navigation
* Content area
* Responsive tables
* Cards
* Charts
* Detail panels

Sidebar should contain role-specific navigation.

---

# 25. LOCALSTORAGE ARCHITECTURE

Create a clean localStorage data layer.

Suggested keys:

```text
anupam_users
anupam_roles
anupam_flats
anupam_owners
anupam_tenants
anupam_members
anupam_vehicles
anupam_documents
anupam_tickets
anupam_ticket_comments
anupam_chats
anupam_messages
anupam_notifications
anupam_guards
anupam_supervisors
anupam_brokers
anupam_activity_logs
anupam_auth_session
```

Create reusable functions:

```text
getData()
setData()
addItem()
updateItem()
deleteItem()
findItem()
searchItems()
```

Create a proper abstraction layer so localStorage can later be replaced with REST/GraphQL APIs.

---

# 26. DEMO DATA

Pre-populate the application with realistic demo data.

Create:

* 20+ flats
* 10+ owners
* 10+ tenants
* 20+ family members
* 15+ vehicles
* 5 guards
* 2 supervisors
* 3 brokers
* 10+ tickets
* 20+ chat messages
* Notifications
* Documents metadata

Use realistic Indian names and phone numbers.

Use masked Aadhaar examples rather than real Aadhaar information.

Example:

`XXXX-XXXX-1234`

---

# 27. ACTIVITY LOG

Admin should be able to see important activity.

Example:

**Today**

Broker registered Rahul Sharma.

Owner updated vehicle RJ14AB1234.

Guard searched vehicle RJ14AB1234.

Supervisor changed ticket #104 status.

Tenant added family member.

Admin marked tenant as LEFT.

Display:

* User
* Action
* Date/time
* Entity
* Description

---

# 28. DATA VALIDATION

Forms should have proper validation.

Examples:

* Required fields
* Valid email
* Valid phone
* Vehicle number format
* Date validation
* Password validation
* Duplicate vehicle detection
* Duplicate email detection
* Duplicate flat assignment prevention

Show useful validation messages.

---

# 29. CONFIRMATION & SAFETY

Destructive actions must always show confirmation.

Examples:

Delete vehicle?

Mark resident as LEFT?

Deactivate user?

Delete family member?

Close ticket?

Delete ticket?

Use clear confirmation dialogs.

---

# 30. EMPTY STATES

Every section should have a beautiful empty state.

Examples:

**No vehicles found**

“Add a vehicle to start managing parking information.”

Button:

**Add Vehicle**

Do this throughout the application.

---

# 31. RESPONSIVE TABLES

On mobile, do NOT force large desktop tables.

Convert table rows into cards.

For example:

Desktop:

| Resident | Flat | Phone | Status | Action |

Mobile:

Resident Card:

**Rahul Sharma**

Flat A-204

📞 +91 XXXXX XXXXX

Status: Active

[View Details]

---

# 32. DETAIL PAGES

Every major entity should have a detail page.

Resident:

* Profile
* Flat
* Owner
* Family
* Vehicles
* Documents
* History
* Tickets

Owner:

* Profile
* Flats
* Family
* Vehicles
* Tenants
* Documents
* History

Flat:

* Owner
* Tenant
* Family
* Vehicles
* Documents
* History

Vehicle:

* Vehicle details
* Resident
* Flat
* Document
* Status
* History

Ticket:

* Ticket information
* Comments
* Timeline
* Status
* Assignment

---

# 33. ACCESS CONTROL MATRIX

Implement UI permissions approximately as follows:

| Feature            | Admin | Supervisor | Guard       | Broker              | Owner        | Tenant       |
| ------------------ | ----- | ---------- | ----------- | ------------------- | ------------ | ------------ |
| View all residents | YES   | YES        | Search only | YES                 | Own flat     | Own profile  |
| Register tenant    | YES   | Limited    | NO          | YES                 | NO           | NO           |
| Mark tenant LEFT   | YES   | YES        | NO          | YES                 | NO           | NO           |
| Manage owners      | YES   | View       | View        | Update verification | Own profile  | View owner   |
| Search vehicle     | YES   | YES        | YES         | YES                 | Own vehicles | Own vehicles |
| Manage vehicles    | YES   | Limited    | NO          | During registration | Own          | Own          |
| View guards        | YES   | YES        | Limited     | NO                  | NO           | NO           |
| Manage tickets     | YES   | YES        | Limited     | Limited             | Own          | Own          |
| Community chat     | YES   | YES        | YES         | YES                 | YES          | YES          |
| User management    | YES   | Limited    | NO          | NO                  | NO           | NO           |
| Analytics          | YES   | YES        | NO          | NO                  | Limited      | NO           |

Adapt permissions throughout the application.

---

# 34. UX FLOW — NEW TENANT

The complete flow should be:

```text
Broker Login
      ↓
Broker Dashboard
      ↓
Register Tenant
      ↓
Enter Personal Details
      ↓
Upload Photo
      ↓
Enter Aadhaar
      ↓
Enter Flat Details
      ↓
Verify Owner
      ↓
Add Rent Agreement
      ↓
Add Family Members
      ↓
Add Vehicles
      ↓
Review Information
      ↓
Submit
      ↓
Tenant Account Created
      ↓
Mock Email Generated
      ↓
Tenant Login
      ↓
Tenant Dashboard
```

---

# 35. UX FLOW — GUARD SEARCH

```text
Guard Login
      ↓
Search
      ↓
Enter:
Resident Name / Vehicle Number / Flat Number
      ↓
Search Results
      ↓
Select Resident
      ↓
Resident Details
      ↓
Verify:
Photo
Name
Flat
Owner
Vehicle
Status
      ↓
Back to Search
```

This workflow must require as few clicks as possible.

---

# 36. UX FLOW — MOVE OUT

```text
Resident Details
      ↓
Mark as LEFT
      ↓
Confirmation
      ↓
Move-out Date
      ↓
Reason
      ↓
Remarks
      ↓
Confirm
      ↓
Resident Status = LEFT
      ↓
Historical Record Preserved
```

---

# 37. UX FLOW — TICKET

```text
Resident Dashboard
      ↓
Tickets
      ↓
Create Ticket
      ↓
Category
      ↓
Priority
      ↓
Description
      ↓
Attachment
      ↓
Submit
      ↓
Admin Dashboard
      ↓
Ticket Received
      ↓
Assign
      ↓
In Progress
      ↓
Comment
      ↓
Resolve
      ↓
Resident Notification
      ↓
Closed
```

---

# 38. LANDING PAGE + APPLICATION TRANSITION

The landing page should feel separate from the authenticated application.

After login:

* Smooth transition
* Dashboard loads
* Show welcome message
* Show relevant role dashboard

Use realistic micro-interactions but avoid excessive animations.

---

# 39. UI COMPONENT SYSTEM

Create reusable components for:

* Button
* Input
* Select
* Date picker
* File upload
* Avatar
* Badge
* Card
* Modal
* Drawer
* Bottom sheet
* Table
* Mobile card
* Search bar
* Tabs
* Toast
* Dropdown
* Pagination
* Empty state
* Loading skeleton
* Confirmation dialog
* Timeline
* Chat bubble
* Notification item

Do not duplicate UI code unnecessarily.

---

# 40. IMPORTANT SECURITY-STYLE UX

Even though this is a localStorage prototype, design the UI as if it were handling sensitive resident information.

Therefore:

* Mask Aadhaar numbers
* Don't display sensitive documents on search cards
* Restrict sensitive information by role
* Add confirmation before destructive actions
* Show access-denied states
* Don't expose admin functionality to guards
* Don't expose other residents' private information to owners/tenants
* Use clear role indicators

IMPORTANT: This is only a prototype. localStorage is **not secure enough for production storage of Aadhaar or other sensitive documents**. Structure the application so real secure backend storage/authentication can replace it later.

---

# 41. POLISHED UI STATES

Implement:

* Loading
* Success
* Error
* Empty
* No search results
* Permission denied
* Session expired
* Invalid form
* Duplicate record
* Offline/demo mode

Show a small indicator:

**Demo Mode — Local Storage**

so users understand that this version has no real backend.

---

# 42. FINAL QUALITY REQUIREMENT

Do NOT create only static screens.

Every major button and workflow must actually work through localStorage.

For example:

If I:

1. Register a tenant as Broker
2. Add family members
3. Add vehicles
4. Submit registration
5. Logout
6. Login as Guard
7. Search that tenant by name
8. Search their vehicle
9. View their flat

the data must still exist.

Similarly:

If I create a ticket as Tenant:

1. Create ticket
2. Logout
3. Login as Admin
4. View ticket
5. Add comment
6. Change status to Resolved
7. Logout
8. Login as Tenant

the tenant should see the updated ticket.

The same principle must apply to:

* Vehicles
* Family members
* Residents
* Flats
* Users
* Tickets
* Comments
* Chats
* Notifications
* Move-out records

---

# 43. DESIGN PRIORITY

Prioritize the following in order:

1. **Excellent mobile UX**
2. **Simple navigation**
3. **Security-oriented information presentation**
4. **Fast Guard search**
5. **Complete Broker registration workflow**
6. **Powerful Admin dashboard**
7. **Clean Owner/Tenant portals**
8. **Ticket management**
9. **Chat**
10. **Beautiful landing page**

The application should look like a **real SaaS product**, not a school/project dashboard.

---

# 44. FINAL ACCEPTANCE CRITERIA

Before considering the application complete, verify that:

* [ ] Landing page is complete and visually impressive
* [ ] Login works
* [ ] Role-based login works
* [ ] Admin dashboard works
* [ ] Supervisor dashboard works
* [ ] Guard dashboard works
* [ ] Broker dashboard works
* [ ] Owner dashboard works
* [ ] Tenant dashboard works
* [ ] Tenant registration works
* [ ] Owner verification works
* [ ] Family members can be added
* [ ] Aadhaar/document UI works
* [ ] Rent agreement UI works
* [ ] Vehicles can be added/updated/deleted
* [ ] Residents can be marked LEFT
* [ ] Historical records remain available
* [ ] Guards can search residents
* [ ] Guards can search vehicles
* [ ] Guards can search flats
* [ ] Supervisors can search
* [ ] Supervisors can view guards
* [ ] Admin can view all records
* [ ] Flat management works
* [ ] Ticket creation works
* [ ] Ticket comments work
* [ ] Ticket status works
* [ ] Ticket resolution works
* [ ] Chat works
* [ ] Notifications work
* [ ] LocalStorage persistence works
* [ ] Search works
* [ ] Forms validate correctly
* [ ] Permissions are respected
* [ ] Mobile layout is excellent
* [ ] Desktop layout is responsive
* [ ] Loading states exist
* [ ] Empty states exist
* [ ] Error states exist
* [ ] Confirmation dialogs exist
* [ ] Demo data exists
* [ ] No major button is non-functional
* [ ] No major workflow is represented only as static UI

---

# FINAL INSTRUCTION

Build the complete **Anupam Apartment Society Management System** from this specification.

Do not simplify the requirements.

Do not omit functionality because the application is a prototype.

Implement the complete frontend experience and make all functionality operational using **localStorage and mock/demo data only**.

The result should look and behave like a **premium, production-ready apartment management mobile application**, while keeping the architecture ready for future real backend/API integration.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/be5c0a80-5aa9-44fa-82cd-766d7801f42a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
