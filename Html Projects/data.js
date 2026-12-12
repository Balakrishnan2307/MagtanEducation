window.MAGTAN_DATA = {
  roles: {
    admin: {
      id: 'admin',
      label: 'Super Admin',
      userName: 'Karthik Subramanian',
      designation: 'Managing Director',
      dept: 'All',
      email: 'admin@magtan.in',
      avatar: 'KS'
    },
    manager: {
      id: 'manager',
      label: 'Manager (IT)',
      userName: 'Priya Narayanan',
      designation: 'Engineering Manager',
      dept: 'IT',
      email: 'priya.n@magtan.in',
      avatar: 'PN'
    },
    employee: {
      id: 'employee',
      label: 'Employee',
      userName: 'Arjun Menon',
      designation: 'Senior Flutter Developer',
      dept: 'IT',
      email: 'arjun.m@magtan.in',
      avatar: 'AM'
    }
  },

  screens: [
    {
      id: 'login',
      title: 'Login & Role Access',
      short: 'Login',
      icon: '🔐',
      phase: 'P1',
      desc: 'Secure HTTPS authentication with role-based routing for Super Admin, Manager, and Employee.',
      features: [
        'Corporate email / Employee ID sign-in',
        'Role-aware dashboard redirect after login',
        'Forgot password & secure session token flow',
        'Quick demo switcher for stakeholder walkthroughs'
      ],
      roles: ['Super Admin', 'Manager', 'Employee']
    },
    {
      id: 'dashboard',
      title: 'Dashboard',
      short: 'Home',
      icon: '🏠',
      phase: 'P1',
      desc: 'Unified KPI snapshot showing department counts, live attendance status, task progress, and training summary.',
      features: [
        'Employee count & MAGTAN IT / Education split',
        'Present, absent, and on-leave donut summary',
        'Pending vs completed task progress cards',
        'Role-specific quick actions & training highlight'
      ],
      roles: ['Super Admin', 'Manager', 'Employee']
    },
    {
      id: 'employees',
      title: 'Employee Management',
      short: 'Team',
      icon: '👥',
      phase: 'P1',
      desc: 'Directory to create, edit, view, and deactivate profiles organized under MAGTAN IT and MAGTAN Education.',
      features: [
        'Search & department tabs (All / IT / Education)',
        'Employee ID, contact, designation, joining date',
        'Reporting manager assignment & active/inactive toggle',
        'Add new employee bottom-sheet form'
      ],
      roles: ['Super Admin', 'Manager', 'Employee']
    },
    {
      id: 'attendance',
      title: 'Attendance & Leave',
      short: 'Attend',
      icon: '📍',
      phase: 'P1',
      desc: 'Mobile check-in/out with optional GPS verification, attendance history, leave requests, and corrections.',
      features: [
        'Live Check-In / Check-Out with elapsed timer',
        'Optional GPS verification badge & consent control',
        'Daily/monthly history & attendance correction requests',
        'Leave request form, balance, and manager approval'
      ],
      roles: ['Super Admin', 'Manager', 'Employee']
    },
    {
      id: 'tasks',
      title: 'Work & Task Assignment',
      short: 'Tasks',
      icon: '✅',
      phase: 'P1',
      desc: 'Assign tasks with priorities and deadlines, track 4 workflow statuses, and review employee submissions.',
      features: [
        'Statuses: Not Started, In Progress, Submitted, Completed',
        'Priority tags, start dates, deadlines & multi-assignee',
        'Submit work notes or file attachment references',
        'Manager review with feedback & approve/rework actions'
      ],
      roles: ['Super Admin', 'Manager', 'Employee']
    },
    {
      id: 'salary',
      title: 'Salary & Payslips',
      short: 'Salary',
      icon: '💳',
      phase: 'P2',
      desc: 'Role-restricted payroll breakdown covering basic salary, allowances, incentives, deductions, and payment history.',
      features: [
        'Strict permission gate controlled by Super Admin',
        'Monthly earnings vs deductions breakdown',
        'Downloadable payslip preview sheet',
        'Payment dates & historical payout ledger'
      ],
      roles: ['Super Admin', 'Permission-gated']
    },
    {
      id: 'courses',
      title: 'Courses & Training',
      short: 'Learn',
      icon: '🎓',
      phase: 'P2',
      desc: 'Internal and external learning catalog with videos, PDFs, links, assessments, and certificates.',
      features: [
        'Video lessons, PDF materials, external links & quizzes',
        'Per-course completion progress bars',
        'Interactive course detail & mark-lesson-complete',
        'Completed certificates & training history tab'
      ],
      roles: ['Super Admin', 'Manager', 'Employee']
    },
    {
      id: 'reports',
      title: 'Performance & Reports',
      short: 'Reports',
      icon: '📊',
      phase: 'P2',
      desc: 'Department-wise and monthly analytics across attendance, task completion, course progress, and feedback.',
      features: [
        'MAGTAN IT vs MAGTAN Education comparative bars',
        'Monthly attendance & task SLA metrics',
        'Course completion rate & manager feedback digest',
        'Export summary report (PDF / CSV) action'
      ],
      roles: ['Super Admin', 'Manager']
    },
    {
      id: 'notifications',
      title: 'Notifications',
      short: 'Alerts',
      icon: '🔔',
      phase: 'P1',
      desc: 'Firebase Cloud Messaging alerts for task assignments, leave approvals, attendance reminders, and courses.',
      features: [
        'Filter by All or Unread notifications',
        'Category icons for Task, Leave, Attendance & Course',
        'One-tap mark all as read',
        'Deep-link tap action to related module'
      ],
      roles: ['Super Admin', 'Manager', 'Employee']
    },
    {
      id: 'settings',
      title: 'Security & Role Settings',
      short: 'Settings',
      icon: '⚙️',
      phase: 'P1',
      desc: 'Admin controls for salary permissions, GPS location-retention consent, and sensitive action audit logs.',
      features: [
        'Salary visibility toggles for Manager & Employee',
        'Optional GPS verification & consent policy toggle',
        'Role access summary aligned to proposal Section 3',
        'Recent audit log of approvals & salary updates'
      ],
      roles: ['Super Admin', 'Manager', 'Employee']
    },
    {
      id: 'chat',
      title: 'Team Chat',
      short: 'Chat',
      icon: '💬',
      phase: 'P1',
      desc: 'Direct two-way messaging between Admin and individual employees for quick task and attendance updates.',
      features: [
        'Admin conversation list with unread counts',
        'Employee direct chat thread with Admin',
        'Instant synced message replies across portals',
        'Timestamped chat bubbles with quick replies'
      ],
      roles: ['Super Admin', 'Employee']
    }
  ],

  chatMessages: {
    'MIT-104': [
      { from: 'admin', text: 'Hi Arjun, please share an update on the Flutter Auth flow by 5 PM.', time: '10:15 AM' },
      { from: 'employee', text: 'Sure sir, login screens are ready. Testing RBAC redirection now.', time: '10:18 AM' }
    ],
    'MIT-108': [
      { from: 'admin', text: 'Deepika, got your schema spec. Will review shortly.', time: '09:40 AM' }
    ],
    'MED-205': [
      { from: 'employee', text: 'Hi Admin, I requested Sick Leave for 14 Dec. Kindly check.', time: '11:05 AM' }
    ]
  },

  employees: [
    {
      id: 'MIT-101',
      name: 'Priya Narayanan',
      initials: 'PN',
      dept: 'IT',
      designation: 'Engineering Manager',
      manager: 'Karthik Subramanian',
      joined: '14 Mar 2022',
      phone: '+91 98401 22410',
      email: 'priya.n@magtan.in',
      status: 'Active',
      attendance: 'Present',
      basic: 72000,
      allowance: 18000,
      incentive: 6500,
      deduction: 5400
    },
    {
      id: 'MIT-104',
      name: 'Arjun Menon',
      initials: 'AM',
      dept: 'IT',
      designation: 'Senior Flutter Developer',
      manager: 'Priya Narayanan',
      joined: '08 Aug 2023',
      phone: '+91 98402 55312',
      email: 'arjun.m@magtan.in',
      status: 'Active',
      attendance: 'Present',
      basic: 58000,
      allowance: 14000,
      incentive: 4500,
      deduction: 4200
    },
    {
      id: 'MIT-108',
      name: 'Deepika Rao',
      initials: 'DR',
      dept: 'IT',
      designation: 'Node.js Backend Engineer',
      manager: 'Priya Narayanan',
      joined: '19 Jan 2024',
      phone: '+91 98403 77190',
      email: 'deepika.r@magtan.in',
      status: 'Active',
      attendance: 'On Leave',
      basic: 52000,
      allowance: 12000,
      incentive: 3000,
      deduction: 3800
    },
    {
      id: 'MIT-112',
      name: 'Vikramaditya S',
      initials: 'VS',
      dept: 'IT',
      designation: 'QA & API Analyst',
      manager: 'Priya Narayanan',
      joined: '03 Jun 2024',
      phone: '+91 98404 61022',
      email: 'vikram.s@magtan.in',
      status: 'Active',
      attendance: 'Present',
      basic: 38000,
      allowance: 9000,
      incentive: 2000,
      deduction: 2700
    },
    {
      id: 'MED-201',
      name: 'Dr. Kavitha Iyer',
      initials: 'KI',
      dept: 'Education',
      designation: 'Academic Operations Lead',
      manager: 'Karthik Subramanian',
      joined: '02 Nov 2021',
      phone: '+91 98405 11298',
      email: 'kavitha.i@magtan.in',
      status: 'Active',
      attendance: 'Present',
      basic: 68000,
      allowance: 15000,
      incentive: 5000,
      deduction: 4900
    },
    {
      id: 'MED-205',
      name: 'Rohan Kulkarni',
      initials: 'RK',
      dept: 'Education',
      designation: 'Senior Trainer — Cloud',
      manager: 'Dr. Kavitha Iyer',
      joined: '15 May 2023',
      phone: '+91 98406 88421',
      email: 'rohan.k@magtan.in',
      status: 'Active',
      attendance: 'Present',
      basic: 48000,
      allowance: 11000,
      incentive: 4000,
      deduction: 3400
    },
    {
      id: 'MED-209',
      name: 'Sneha Joseph',
      initials: 'SJ',
      dept: 'Education',
      designation: 'Curriculum Designer',
      manager: 'Dr. Kavitha Iyer',
      joined: '22 Sep 2023',
      phone: '+91 98407 44019',
      email: 'sneha.j@magtan.in',
      status: 'Active',
      attendance: 'Absent',
      basic: 42000,
      allowance: 10000,
      incentive: 2500,
      deduction: 3100
    },
    {
      id: 'MED-214',
      name: 'Naveen Kumar',
      initials: 'NK',
      dept: 'Education',
      designation: 'Student Success Coordinator',
      manager: 'Dr. Kavitha Iyer',
      joined: '11 Mar 2024',
      phone: '+91 98408 32011',
      email: 'naveen.k@magtan.in',
      status: 'Inactive',
      attendance: 'Off',
      basic: 32000,
      allowance: 7500,
      incentive: 1000,
      deduction: 2200
    }
  ],

  attendanceHistory: [
    { date: '12 Dec 2026', day: 'Sat', in: '09:12 AM', out: '--:--', status: 'Present', gps: 'Office HQ (Verified)' },
    { date: '11 Dec 2026', day: 'Fri', in: '09:04 AM', out: '06:20 PM', status: 'Present', gps: 'Office HQ (Verified)' },
    { date: '10 Dec 2026', day: 'Thu', in: '09:28 AM', out: '06:45 PM', status: 'Late', gps: 'Remote — Approved' },
    { date: '09 Dec 2026', day: 'Wed', in: '08:58 AM', out: '06:10 PM', status: 'Present', gps: 'Office HQ (Verified)' },
    { date: '08 Dec 2026', day: 'Tue', in: '--:--', out: '--:--', status: 'On Leave', gps: 'Casual Leave' }
  ],

  leaveRequests: [
    {
      id: 'LV-301',
      employee: 'Deepika Rao',
      dept: 'IT',
      type: 'Casual Leave',
      dates: '12 Dec – 13 Dec',
      days: 2,
      reason: 'Family function out of town',
      status: 'Pending'
    },
    {
      id: 'LV-302',
      employee: 'Rohan Kulkarni',
      dept: 'Education',
      type: 'Sick Leave',
      dates: '14 Dec',
      days: 1,
      reason: 'Dental follow-up appointment',
      status: 'Pending'
    },
    {
      id: 'LV-298',
      employee: 'Arjun Menon',
      dept: 'IT',
      type: 'Casual Leave',
      dates: '08 Dec',
      days: 1,
      reason: 'Personal errand',
      status: 'Approved'
    }
  ],

  correctionRequests: [
    {
      id: 'CR-41',
      employee: 'Vikramaditya S',
      dept: 'IT',
      date: '10 Dec 2026',
      note: 'Missed check-out tap after client demo',
      requestedOut: '06:35 PM',
      status: 'Pending'
    }
  ],

  tasks: [
    {
      id: 'TSK-101',
      title: 'Finalize Flutter Auth & RBAC Flow',
      dept: 'IT',
      assignees: ['Arjun Menon', 'Deepika Rao'],
      priority: 'High',
      status: 'In Progress',
      start: '09 Dec',
      deadline: '15 Dec',
      desc: 'Implement secure JWT login, token refresh, and role-based home redirection for Super Admin, Manager, and Employee.',
      note: 'Login screens and secure storage complete. Integrating Express middleware next.',
      attachment: 'rbac-flow-v2.pdf',
      feedback: ''
    },
    {
      id: 'TSK-102',
      title: 'Prepare PostgreSQL Schema Spec',
      dept: 'IT',
      assignees: ['Deepika Rao'],
      priority: 'High',
      status: 'Submitted',
      start: '05 Dec',
      deadline: '12 Dec',
      desc: 'Document normalized tables for users, departments, attendance logs, leaves, tasks, payroll, and training certificates.',
      note: 'ER diagram and migration scripts pushed for review.',
      attachment: 'magtan-db-schema.sql',
      feedback: ''
    },
    {
      id: 'TSK-103',
      title: 'Record Module 4 Cloud Video Lesson',
      dept: 'Education',
      assignees: ['Rohan Kulkarni'],
      priority: 'Medium',
      status: 'Not Started',
      start: '13 Dec',
      deadline: '19 Dec',
      desc: 'Create a 25-minute walkthrough video covering object storage security and Firebase Cloud Messaging setup.',
      note: '',
      attachment: '',
      feedback: ''
    },
    {
      id: 'TSK-104',
      title: 'QA Test Matrix for Attendance GPS',
      dept: 'IT',
      assignees: ['Vikramaditya S'],
      priority: 'Medium',
      status: 'Completed',
      start: '01 Dec',
      deadline: '10 Dec',
      desc: 'Validate optional GPS consent prompts, geofence edge cases, and offline retry behavior on Android devices.',
      note: 'All 28 test cases passed on Android 13 & 14.',
      attachment: 'gps-qa-report.xlsx',
      feedback: 'Thorough coverage. Approved for Phase 1 sign-off.'
    },
    {
      id: 'TSK-105',
      title: 'Update Onboarding PDF Handbook',
      dept: 'Education',
      assignees: ['Sneha Joseph'],
      priority: 'Low',
      status: 'Submitted',
      start: '06 Dec',
      deadline: '14 Dec',
      desc: 'Refresh MAGTAN Education faculty onboarding guide with new leave policy and LMS course instructions.',
      note: 'Draft v3 uploaded with updated diagrams.',
      attachment: 'edu-onboarding-v3.pdf',
      feedback: ''
    }
  ],

  paymentHistory: [
    { month: 'November 2026', paidOn: '30 Nov 2026', status: 'Paid', ref: 'PAY-202611' },
    { month: 'October 2026', paidOn: '31 Oct 2026', status: 'Paid', ref: 'PAY-202610' },
    { month: 'September 2026', paidOn: '30 Sep 2026', status: 'Paid', ref: 'PAY-202609' }
  ],

  courses: [
    {
      id: 'CRS-01',
      title: 'Flutter Clean Architecture',
      type: 'Internal',
      dept: 'IT',
      format: 'Video • PDF • Quiz',
      duration: '4h 30m',
      progress: 75,
      lessons: [
        { title: '1. Folder structure & feature layers', done: true },
        { title: '2. State management patterns', done: true },
        { title: '3. Dio interceptors & HTTPS security', done: true },
        { title: '4. Final architecture assessment', done: false }
      ],
      certificate: ''
    },
    {
      id: 'CRS-02',
      title: 'Data Privacy & GPS Consent Policy',
      type: 'Internal',
      dept: 'All',
      format: 'PDF • Quiz',
      duration: '1h 15m',
      progress: 100,
      lessons: [
        { title: '1. Handling employee & salary data', done: true },
        { title: '2. GPS consent & retention rules', done: true },
        { title: '3. Compliance quiz (Score: 95%)', done: true }
      ],
      certificate: 'CERT-MGT-2026-884'
    },
    {
      id: 'CRS-03',
      title: 'Effective Technical Mentoring',
      type: 'External',
      dept: 'Education',
      format: 'Video • Link',
      duration: '3h 00m',
      progress: 40,
      lessons: [
        { title: '1. Structuring weekly feedback loops', done: true },
        { title: '2. Rubric-based task evaluation', done: false },
        { title: '3. Building learner confidence', done: false }
      ],
      certificate: ''
    }
  ],

  notifications: [
    {
      id: 'N-1',
      cat: 'Task',
      icon: '✅',
      title: 'Submission awaiting review',
      body: 'Deepika Rao submitted "Prepare PostgreSQL Schema Spec".',
      time: '12m ago',
      unread: true,
      target: 'tasks'
    },
    {
      id: 'N-2',
      cat: 'Leave',
      icon: '📅',
      title: 'New leave request',
      body: 'Rohan Kulkarni requested 1 day Sick Leave on 14 Dec.',
      time: '1h ago',
      unread: true,
      target: 'attendance'
    },
    {
      id: 'N-3',
      cat: 'Course',
      icon: '🎓',
      title: 'Certificate unlocked',
      body: 'You completed "Data Privacy & GPS Consent Policy".',
      time: '3h ago',
      unread: false,
      target: 'courses'
    },
    {
      id: 'N-4',
      cat: 'Attendance',
      icon: '📍',
      title: 'Attendance correction pending',
      body: 'Vikramaditya S requested a check-out update for 10 Dec.',
      time: 'Yesterday',
      unread: true,
      target: 'attendance'
    }
  ],

  auditLogs: [
    { action: 'Updated salary permission for Manager role', by: 'Karthik Subramanian', time: '12 Dec, 09:05 AM' },
    { action: 'Approved Casual Leave (LV-298) for Arjun Menon', by: 'Priya Narayanan', time: '07 Dec, 04:42 PM' },
    { action: 'Published November 2026 payslips (8 records)', by: 'Karthik Subramanian', time: '30 Nov, 11:15 AM' }
  ]
};
