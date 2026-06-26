# Mentneo Enterprise OS - Complete Operations & Workflow Guide

Welcome to the **Mentneo Enterprise Management Platform** (Enterprise OS). This document details the exact workflows, functionalities, and role-based access controls (RBAC) across all modules of the system.

---

## 👥 Role-Based Access Control (RBAC) Matrix

Mentneo is designed with strict boundaries separating executive, management, staff, and internship access scopes. Below is a summary of what each role can access and modify:

| Section / Module | SUPER_ADMIN / CEO | HR Manager | Sales Manager | Accounts Manager | Team Lead | Employee | Intern |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Dashboard Analytics** | Full | HR & Recruitment | Sales & Leads | Finance & Invoices | Team Metrics | Personal | Personal |
| **HR Directory** | View / Add | Full Control | No Access | No Access | View Only | No Access | No Access |
| **Attendance Logging** | Log / View All | Log / View All | Log / View Own | Log / View Own | Log / View Team | Log / View Own | Log / View Own |
| **Leave Requests** | Approve All | Full Control | Request Own | Request Own | Review Team | Request Own | Request Own |
| **Payroll Processing** | Full Control | Full Control | No Access | Full Control | No Access | View Payslips | View Payslips |
| **Performance Review** | Log Reviews | Log Reviews | No Access | No Access | Log / View Team | View Own / OKR | View Own / OKR |
| **Document DMS** | Full Control | Full Control | View Policies | View Policies | View Policies | View Policies | View Policies |
| **Assets Inventory** | Full Control | Full Control | No Access | View Only | View Only | View Assigned | View Assigned |
| **Grievance Compliance**| Full Control | Process Claims | No Access | No Access | No Access | Raise Complain | Raise Complain |
| **Exit Clearance** | Full Control | Approve Clearance | No Access | Process Settlement| No Access | Resign Timeline | Resign Timeline |
| **Secure Email & Cal** | Full Control | Full Control | Send Emails | Send Emails | Send Emails | Send Emails | Send Emails |
| **AI Automation Hub** | Full Control | ATS & Questions | Sales Scoring | Report Synthesizer | No Access | No Access | No Access |

---

## 🔄 Core Department Workflows

```mermaid
graph TD
    A["Job Posting Published (HR)"] --> B["Candidate Submits Resume (Careers Portal)"]
    B --> C["AI Resume Screening & Fit Score Generated"]
    C --> D["Recruiter Reviews Candidate File & AI Strengths"]
    D --> E["Technical / HR Interview Scheduled"]
    E --> F["Candidate Accepted & Marked 'Hired'"]
    F --> G["Intern Profile Created (HR)"]
    G --> H["Mentor & Project Tasks Assigned (Team Lead)"]
    H --> I["Attendance Logged / Weekly Performance Rated"]
    I --> J["Internship Completion Certificate Issued"]
    
    style C fill:#6366f1,stroke:#4f46e5,color:#fff
    style G fill:#10b981,stroke:#059669,color:#fff
```

---

## 🛠️ Step-by-Step Module Workflows

### 1. Authentication & Session Management
Mentneo implements an enterprise login gateway protected by multi-factor challenge checks.
* **Registration & Verify Email**: Users created onboarding-wise receive password reset activation links. Account access remains locked until verification is complete.
* **Account Lock Policy**: Backend routes monitor consecutive failed attempts; the user account is automatically locked for 15 minutes after 5 failures.
* **MFA Verification**: After password matching, users enter a 6-digit TOTP key (simulated with standard `123456` key) to authorize dashboard access.

### 2. Human Resources (HR) & Attendance
* **HR Actions**: Can click **"Add Staff"** to register a new employee (setting designate department, email, phone, and salary parameters) or an Intern.
* **Daily Attendance Logger**: Every staff member clocks in on their dashboard or the HR tab by clicking **"Clock In"**.
* **Leave Requests Board**: Employees submit leave durations, and HR Managers or Team Leads click **Approve** or **Reject**.

### 3. Payroll Management
HR handles salary structures, allowances, deductions, and disbursals.
* **Salary Structure**: Edit base salaries, allowances (housing, travel), deductions (taxes, health insurance), and performance bonuses.
* **Payroll processing**: Disburse monthly salaries. Marking payroll entries as `PAID` generates secure PDF payslips stored in the Document DMS.
* **Payslip download**: Employees check historical payslips on their client tab and download the PDF.

### 4. OKR Performance & KPI reviews
Tracks employee evaluations and targets.
* **Goal Assigning**: Leads/HR define strategic goals, description details, target dates, and priority weight multipliers.
* **Status Updates**: Employees move their goals from `TODO` to `IN_PROGRESS` or `ACHIEVED`.
* **Manager Evaluations**: HR logs performance feedback ratings (1 to 5 stars) stored in the review log.

### 5. Document DMS & CDN Storage
A corporate depository supporting version control.
* **PDF File Select**: Drag-and-drop or select actual PDF documents. The system extracts sizes, file names, and extension types.
* **Cloudinary CDN Upload**: Files are uploaded to Cloudinary, returning public secure links saved in PostgreSQL.
* **Version History Control**: Uploading new document revisions increments the document version (`v1` to `v2`) and appends a changelog history log.

### 6. Asset Inventory & Servicing
Coordinates device inventory and lifecycle maintenance.
* **Inventory registry**: Add laptops, mobile phones, or license keys with serial numbers.
* **Assignments**: Check out devices to employees. If a staff member returns a device, mark it as returned.
* **Maintenance Logs**: Log diagnostic details, technicians, and repair costs. Status `PENDING` flags the asset as in maintenance.

### 7. Grievance Compliance portal
A compliant portal to resolve workplace issues.
* **Anonymous reports**: Employees can check a box to submit complaints anonymously, protecting their identity from HR.
* **HR Investigations**: Compliance managers update case logs (`INVESTIGATING`, `RESOLVED`, `CLOSED`) and assign investigators.

### 8. Exit Clearance Wizard
Handles timelines and final settlements for departing staff.
* **Notice periods**: Employees file resignations with target exit dates.
* **Department audits**: Checklists require signoff on IT access revocation, finance clearance, asset returns, and keys.
* **Final Settlements**: HR inputs settlement calculations, logs exit interview summaries, and clearances terminate active employee statuses.

### 9. Secure Email Client & Calendar
Encrypted internal communication directory.
* **Dual-Pane Mailbox**: Browse folders (Inbox, Sent, Starred, Drafts, Trash) and compose messages.
* **Announcement Broadcasts**: HR can broadcast company announcements or department alerts.
* **Calendar Scheduler**: Schedule team meetings with durations and links. Attendees receive automatic calendar invitation emails.

### 10. ATS Recruitment Pipeline
* **AI Resume screening**: Parses CV text against target job descriptions to produce AI match scores and summary analyses.
* **ATS Kanban Pipeline**: Move candidate cards through columns:
  $$\text{Applied} \rightarrow \text{Screening} \rightarrow \text{Interview} \rightarrow \text{Evaluation} \rightarrow \text{Offer} \rightarrow \text{Hired}$$
