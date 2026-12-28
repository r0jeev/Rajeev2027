// Rajeev Life Tracker - Roadmap, Categories & Configuration (Professional Indian English)
window.APP_DATA = {
  PLAN_START: '2027-01-01',
  PLAN_END: '2027-06-30',
  PORTFOLIO_START: '2027-02-26',
  DEFAULT_BUDGET: 20000,
  SALARY_DEFAULT: 25000,

  PLANNER_CATEGORIES: [
    { id: 'office', label: 'Office', color: '#38bdf8' },
    { id: 'personal', label: 'Personal', color: '#a78bfa' },
    { id: 'study', label: 'Study', color: '#14b8a6' },
    { id: 'health', label: 'Health', color: '#22c55e' },
    { id: 'other', label: 'Other', color: '#94a3b8' }
  ],

  PRIORITIES: [
    { id: 'high', label: 'High', color: '#f43f5e' },
    { id: 'medium', label: 'Medium', color: '#f59e0b' },
    { id: 'low', label: 'Low', color: '#38bdf8' }
  ],

  EXPENSE_CATEGORIES: [
    { id: 'khana', label: 'Food & Dining', short: 'Food', color: '#f97316' },
    { id: 'petrol', label: 'Fuel & Commute', short: 'Fuel', color: '#eab308' },
    { id: 'ghar', label: 'Home & Utilities', short: 'Home', color: '#38bdf8' },
    { id: 'mobile', label: 'Mobile & Recharge', short: 'Mobile', color: '#a855f7' },
    { id: 'shopping', label: 'Shopping', short: 'Shopping', color: '#ec4899' },
    { id: 'family', label: 'Family & Friends', short: 'Family', color: '#14b8a6' },
    { id: 'health', label: 'Health & Medical', short: 'Health', color: '#22c55e' },
    { id: 'other', label: 'Miscellaneous', short: 'Other', color: '#94a3b8' }
  ],

  INCOME_CATEGORIES: [
    { id: 'salary', label: 'Monthly Salary', short: 'Salary', color: '#22c55e' },
    { id: 'other_income', label: 'Other Income', short: 'Other', color: '#14b8a6' }
  ],

  FIXED_COSTS: [
    { id: 'petrol_fill', label: 'Fuel Refill', sub: 'Approx. ₹500', type: 'expense', category: 'petrol', amount: 500, note: 'Petrol refill' },
    { id: 'electricity', label: 'Electricity Bill', sub: 'Monthly', type: 'expense', category: 'ghar', amount: '', note: 'Monthly electricity bill' },
    { id: 'salary_add', label: 'Salary Credit', sub: '₹25,000', type: 'income', category: 'salary', amount: 25000, note: 'Monthly salary — Navi Mumbai' }
  ],

  GROWTH_RULES: [
    { title: 'Never watch videos passively', desc: 'Pair every technical session with a hands-on lab or practical exercise.' },
    { title: 'Do not double up after a miss', desc: 'If you miss one day, simply resume tomorrow with your regular 60–90 min plan.' },
    { title: 'Never miss two days in a row', desc: 'Protecting consistency matters more than intensity. Keep the chain alive.' },
    { title: 'Zero paid courses or loans', desc: 'Rely on Microsoft Learn, Cisco NetAcad, free tiers, and open documentation.' }
  ],

  MOTIVATION_MESSAGES: [
    'Well done, Rajeev. Another steady step closer to your ₹45,000–65,000/month Cloud & IAM role.',
    'Excellent consistency. 60–90 focused minutes daily compound into remarkable career growth.',
    'Strong session today. Practical labs build real interview confidence — keep it going.',
    'Clean finish. Rest well tonight and return tomorrow with calm focus.',
    'Day completed on schedule. Your discipline in Navi Mumbai is shaping a strong future.'
  ],

  MONTH_PLANS: [
    {
      month: 1,
      yearMonth: '2027-01',
      label: 'Month 1 · Jan 2027',
      short: 'Jan',
      title: 'Networking Foundations & AZ-900',
      summary: 'Cisco Networking Academy, Microsoft Learn fundamentals, and core cloud architecture.'
    },
    {
      month: 2,
      yearMonth: '2027-02',
      label: 'Month 2 · Feb 2027',
      short: 'Feb',
      title: 'SC-900, Entra ID, Intune & PowerShell',
      summary: 'Identity & endpoint essentials with Project 1 (M365 mini lab). Applications begin 26 Feb.'
    },
    {
      month: 3,
      yearMonth: '2027-03',
      label: 'Month 3 · Mar 2027',
      short: 'Mar',
      title: 'AZ-104 Depth, Project 2 & Applications',
      summary: 'Azure administration, RBAC, VNets, monitoring, and structured daily job applications.'
    },
    {
      month: 4,
      yearMonth: '2027-04',
      label: 'Month 4 · Apr 2027',
      short: 'Apr',
      title: 'Linux, Git, Docker, CI/CD & Project 3',
      summary: 'Automation workflow essentials; schedule AZ-104 once practice tests consistently hit 85%+.'
    },
    {
      month: 5,
      yearMonth: '2027-05',
      label: 'Month 5 · May 2027',
      short: 'May',
      title: 'Defender, Deep IAM & SC-300 Start',
      summary: 'Zero Trust, Conditional Access, PIM, Defender alerts, and Project 4 portfolio build.'
    },
    {
      month: 6,
      yearMonth: '2027-06',
      label: 'Month 6 · Jun 2027',
      short: 'Jun',
      title: 'Mock Interviews & Career Transition',
      summary: 'Final interview sprints, referrals, and offer negotiation targeting ₹45,000–65,000/month.'
    }
  ],

  // Exact 26 weeks spanning 2027-01-01 to 2027-06-30 (181 days total; Week 26 has 6 days)
  WEEKS: [
    {
      week: 1, month: 1, start: '2027-01-01', end: '2027-01-07',
      title: 'Networking Foundations',
      topics: ['IPv4 addressing, subnetting basics, DNS & DHCP', 'OSI vs TCP/IP model mapped to Desktop Support work', 'Core ports & protocols: HTTP/S, SSH, RDP, LDAP, Kerberos'],
      lab: 'Complete Cisco NetAcad intro lab and practise ipconfig /all, nslookup, and tracert locally.',
      english: 'Record and review a crisp 60-second professional self-introduction.'
    },
    {
      week: 2, month: 1, start: '2027-01-08', end: '2027-01-14',
      title: 'Cloud Concepts (AZ-900 Part 1)',
      topics: ['IaaS, PaaS, SaaS & the Shared Responsibility Model', 'Public, private, and hybrid cloud comparisons', 'Azure Regions, Availability Zones & Subscriptions'],
      lab: 'Finish Microsoft Learn AZ-900 cloud concept modules and sketch your own revision notes.',
      english: 'Explain IaaS vs PaaS vs SaaS aloud as if briefing your reporting manager.'
    },
    {
      week: 3, month: 1, start: '2027-01-15', end: '2027-01-21',
      title: 'Azure Core Services (AZ-900 Part 2)',
      topics: ['VMs, App Service, Storage Accounts & Azure SQL overview', 'Resource Groups, Resource Locks & Azure Policy basics', 'Pricing Calculator & TCO fundamentals'],
      lab: 'Use Azure sandbox/free tier to explore Resource Groups and create a test storage account.',
      english: 'Draft concise daily stand-up updates (Yesterday, Today, Blockers).'
    },
    {
      week: 4, month: 1, start: '2027-01-22', end: '2027-01-28',
      title: 'AZ-900 Revision & Practice Assessments',
      topics: ['Governance, RBAC overview, Cost Management & Monitoring', 'Microsoft Learn AZ-900 practice assessment attempts', 'Consolidate weak areas into a short error log'],
      lab: 'Take two mock assessments and document a one-line takeaway for every missed question.',
      english: 'Practise clear pronunciation and short sentences using 10 core Azure terms.'
    },
    {
      week: 5, month: 1, start: '2027-01-29', end: '2027-02-04',
      title: 'SC-900 Start: Security & Zero Trust',
      topics: ['CIA triad and the three pillars of Zero Trust', 'Authentication (AuthN) vs Authorization (AuthZ)', 'MFA, SSPR & passwordless fundamentals'],
      lab: 'Audit MFA and recovery settings on a test Microsoft account or free tenant.',
      english: 'Write a polite, structured IT ticket escalation email in crisp English.'
    },
    {
      week: 6, month: 2, start: '2027-02-05', end: '2027-02-11',
      title: 'Microsoft Entra ID Essentials',
      topics: ['Users, Assigned vs Dynamic Groups & licensing', 'Entra ID roles vs Azure RBAC roles', 'Conditional Access basics & sign-in log inspection'],
      lab: 'Create test users, security groups, and assign least-privilege roles in a trial tenant.',
      english: 'Practise a calm mock support call guiding a user through MFA enrolment.'
    },
    {
      week: 7, month: 2, start: '2027-02-12', end: '2027-02-18',
      title: 'Intune & Endpoint Management',
      topics: ['MDM vs MAM and device enrolment lifecycle', 'Compliance policies & configuration profiles', 'Windows Autopilot workflow (leveraging Desktop Support experience)'],
      lab: 'Explore the Intune portal and document a sample corporate compliance policy.',
      english: 'Frame your current Desktop Support achievements with a cloud-readiness perspective.'
    },
    {
      week: 8, month: 2, start: '2027-02-19', end: '2027-02-25',
      title: 'PowerShell Basics + Project 1 (M365 Lab)',
      topics: ['Cmdlets, Get-Help, pipelines, variables & loops', 'Automating user/group exports using CSV files', 'Project 1: Publish M365 + Entra ID IAM lab documentation on GitHub'],
      lab: 'Write a PowerShell script to read/export sample CSV users and attach README screenshots.',
      english: 'Rehearse presenting Project 1 clearly in under two minutes.'
    },
    {
      week: 9, month: 3, start: '2027-02-26', end: '2027-03-04',
      title: 'AZ-104 Identity & Governance + Applications Begin',
      topics: ['Entra ID objects, B2B guest access & custom RBAC roles', 'Management Groups, Subscriptions & Azure Policy', 'Portfolio & Apply track opens: finalise an ATS-friendly resume'],
      lab: 'Design a custom RBAC JSON definition and refresh your LinkedIn and Naukri profiles.',
      english: 'Prepare a composed answer for: "Why are you transitioning into Azure & IAM?"'
    },
    {
      week: 10, month: 3, start: '2027-03-05', end: '2027-03-11',
      title: 'AZ-104 Storage & Resilience',
      topics: ['Blob, Azure Files & LRS/ZRS/GRS redundancy tiers', 'SAS tokens, Access Keys vs Entra authentication', 'Azure Backup & Soft Delete recovery drills'],
      lab: 'Provision a storage account, test a scoped SAS token, and validate soft-delete recovery.',
      english: 'Draft a respectful LinkedIn referral and recruiter outreach message.'
    },
    {
      week: 11, month: 3, start: '2027-03-12', end: '2027-03-18',
      title: 'AZ-104 Compute & Virtual Machines',
      topics: ['VM sizing, managed disks, Managed Identities & extensions', 'VM Scale Sets, Availability Sets & Zones', 'Introductory ARM & Bicep template structure'],
      lab: 'Deploy one Linux and one Windows VM, verify connectivity, and delete immediately to avoid charges.',
      english: 'Structure one real outage-troubleshooting story using the STAR framework.'
    },
    {
      week: 12, month: 3, start: '2027-03-19', end: '2027-03-25',
      title: 'AZ-104 Networking + Project 2',
      topics: ['VNets, subnets, NSGs, ASGs & VNet peering', 'Azure Bastion, VPN Gateway & Private Endpoints', 'Project 2: Secure Hub-Spoke VNet + RBAC architecture'],
      lab: 'Peer two VNets, test NSG allow/deny rules, and publish an architecture diagram + README.',
      english: 'Walk through Project 2 aloud like a three-minute technical interview answer.'
    },
    {
      week: 13, month: 3, start: '2027-03-26', end: '2027-04-01',
      title: 'AZ-104 Monitoring & Mid-Point Review',
      topics: ['Azure Monitor, Log Analytics, Alert Rules & Activity Logs', 'Network Watcher diagnostics (IP flow verify & next hop)', 'Mid-point milestone: 13 weeks completed'],
      lab: 'Configure a metric alert rule, run basic KQL queries, and audit your application pipeline.',
      english: 'Summarise your 3-month progression concisely with confidence.'
    },
    {
      week: 14, month: 4, start: '2027-04-02', end: '2027-04-08',
      title: 'Linux Administration Basics',
      topics: ['File hierarchy, permissions (chmod/chown), users & sudo', 'systemd services, journalctl logs, grep & awk essentials', 'SSH keys, firewall rules & CLI checks (ss, curl)'],
      lab: 'In WSL or an Ubuntu VM, create a user, configure SSH key login, and filter service logs.',
      english: 'Narrate a Linux troubleshooting checklist step by step in plain English.'
    },
    {
      week: 15, month: 4, start: '2027-04-09', end: '2027-04-15',
      title: 'Git & GitHub Workflow',
      topics: ['init, clone, add, commit, push, pull & status', 'Feature branches, Pull Requests, merge conflicts & .gitignore', 'Secret hygiene: never commit credentials or keys'],
      lab: 'Organise all Azure notes, diagrams, and PowerShell scripts into clean GitHub repositories.',
      english: 'Write crisp, professional Pull Request summaries and commit messages.'
    },
    {
      week: 16, month: 4, start: '2027-04-16', end: '2027-04-22',
      title: 'Docker & Container Essentials',
      topics: ['Images vs containers and clean Dockerfile structure', 'Volumes, port mapping & container networking', 'Overview of Azure Container Registry & Container Instances'],
      lab: 'Containerise a simple sample app locally, run it, and inspect stdout logs.',
      english: 'Explain VMs vs containers crisply within 60 seconds.'
    },
    {
      week: 17, month: 4, start: '2027-04-23', end: '2027-04-29',
      title: 'CI/CD Basics + Project 3 + AZ-104 Check',
      topics: ['GitHub Actions YAML workflow fundamentals', 'Keyless deployments using OIDC federation', 'AZ-104 readiness gate: are mock scores consistently 85%+?'],
      lab: 'Project 3: Build a GitHub Actions pipeline to lint and validate Bicep/static assets.',
      english: 'Practise calm, polite responses for expected CTC and notice-period discussions.'
    },
    {
      week: 18, month: 5, start: '2027-04-30', end: '2027-05-06',
      title: 'Microsoft Defender Fundamentals',
      topics: ['Defender for Cloud: Secure Score & recommendations', 'Defender for Endpoint & Defender for Identity overview', 'Security alert triage & incident escalation flow'],
      lab: 'Review Defender for Cloud recommendations and draft a prioritized remediation plan.',
      english: 'Compose a clear executive summary for a simulated L2/L3 security alert.'
    },
    {
      week: 19, month: 5, start: '2027-05-07', end: '2027-05-13',
      title: 'Deep IAM: Conditional Access & Protocols',
      topics: ['Conditional Access lifecycle: Report-only to Enforce', 'OAuth 2.0, OpenID Connect (OIDC) & SAML 2.0 fundamentals', 'App Registrations, Enterprise Apps & Service Principals'],
      lab: 'Design a Conditional Access matrix blocking legacy auth and enforcing MFA for privileged roles.',
      english: 'Practise contrasting SAML 2.0 vs OIDC in interview-friendly language.'
    },
    {
      week: 20, month: 5, start: '2027-05-14', end: '2027-05-20',
      title: 'SC-300 Start: Privileged Identity (PIM)',
      topics: ['Just-In-Time (JIT) elevation using Entra PIM', 'Access Reviews & Entitlement Management workflows', 'Least privilege design & emergency break-glass accounts'],
      lab: 'Document a complete PIM approval workflow and quarterly Access Review blueprint.',
      english: 'Record and refine your answer to: "How would you secure Global Administrator accounts?"'
    },
    {
      week: 21, month: 5, start: '2027-05-21', end: '2027-05-27',
      title: 'Project 4: Enterprise IAM Portfolio',
      topics: ['Combine Zero Trust blueprint, Conditional Access & PIM', 'Include break-glass procedures, audit logging & test matrix', 'Update resume bullets to highlight measurable lab outcomes'],
      lab: 'Polish Project 4 on GitHub with architecture diagram, policy JSON samples & verification sheet.',
      english: 'Run a full 15-minute self-recorded HR plus technical walkthrough.'
    },
    {
      week: 22, month: 5, start: '2027-05-28', end: '2027-06-03',
      title: 'Top 50 Interview Scenarios Revision',
      topics: ['Azure Admin & IAM access-denied debugging scenarios', 'Networking, DNS, NSG & RBAC troubleshooting drills', 'Connect existing Desktop Support strengths to cloud operations'],
      lab: 'Write crisp bullet-point answers for five real-world troubleshooting scenarios daily.',
      english: 'Focus on measured pacing and clarity — calm delivery sounds senior.'
    },
    {
      week: 23, month: 6, start: '2027-06-04', end: '2027-06-10',
      title: 'Mock Interview Sprint 1',
      topics: ['Complete 2–3 timed technical mock interviews', 'Follow up professionally on pending applications & referrals', 'Immediately close recurring technical knowledge gaps'],
      lab: 'Reproduce any tricky interview question inside a quick 20-minute lab session.',
      english: 'Practise justifying your target compensation (₹45,000–65,000/month) politely.'
    },
    {
      week: 24, month: 6, start: '2027-06-11', end: '2027-06-17',
      title: 'Targeted Applications & Technical Rounds',
      topics: ['Prioritise Cloud Support, Junior Azure Admin & IAM Analyst roles', 'Tailor resume keywords accurately to each Job Description', 'Focus on Navi Mumbai, Mumbai & hybrid/remote opportunities'],
      lab: 'Keep crisp revision flashcards ready for RBAC, Conditional Access, VNets & PowerShell.',
      english: 'Practise asking two thoughtful questions at the end of every interview.'
    },
    {
      week: 25, month: 6, start: '2027-06-18', end: '2027-06-24',
      title: 'Final Rounds & Offer Evaluation',
      topics: ['Managerial, stakeholder & culture-fit preparation', 'Evaluate offers holistically: role scope, commute, shift & in-hand CTC', 'Plan a smooth notice-period transition and handover'],
      lab: 'Perform a quick hands-on refresher on Entra ID, CA policies, VMs & NSG rules.',
      english: 'Draft a gracious interview thank-you note and offer-negotiation email.'
    },
    {
      week: 26, month: 6, start: '2027-06-25', end: '2027-06-30',
      title: 'Transition Finish Line (30 Jun 2027)',
      topics: ['Close active interviews or define your next 30-day sprint', 'Reflect on 26 weeks of disciplined execution', 'Outline the next milestone: SC-300 or AZ-500 mastery'],
      lab: 'Export a final JSON backup and archive your GitHub portfolio showcase.',
      english: 'Prepare a confident first-day team introduction email.'
    }
  ]
};
