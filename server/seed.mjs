/**
 * Verified seed content.
 * Sources: Vishal_Resume_New.pdf, Vishal_Resume_FullStack_Developer.pdf,
 * ../vishalr-codes/README.md, ../Recall_map/README.md, GitHub API,
 * and the genuine certificate documents bundled in first/public/certificates/.
 * No invented employment, awards, statistics, credential IDs, or results.
 */
const J = (v) => JSON.stringify(v)

export function seedDatabase(db) {
  const count = (table) => db.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get().c

  if (count('profile') === 0) {
    db.prepare(`INSERT INTO profile (id, name, headline, roles_json, intro, background, philosophy, interests_json, aspirations, email, linkedin, github, location, availability, resume_url)
      VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      'Vishal R.',
      'Building ideas. Engineering experiences. Exploring possibilities.',
      J([
        'Software Developer',
        'Full-Stack Developer',
        'AI Explorer',
        'Cloud Technology Enthusiast',
      ]),
      'B.Tech (Honors) in Computer Science and Business Systems graduate (2026) building full-stack applications, secure access systems, and applied AI experiments. Hands-on internship experience in cloud deployment and data analytics.',
      'I studied Computer Science and Business Systems at R.M.K. Engineering College (2022–2026, CGPA 7.72/10). The degree connected software engineering with business context — how systems are designed, how data informs decisions, and how technical choices affect the people using them. Two internships and a series of end-to-end academic projects turned that foundation into practice.',
      'I value readable code, thoughtful UI/UX, accessibility, and practical problem-solving. I prefer taking a project beyond a basic demo — improving its structure, reliability, and usability — and being honest about what is finished, what is in progress, and what still needs verification.',
      J([
        'Backend engineering with Java, Spring Boot, Flask and REST APIs',
        'Full-stack product development with React, TypeScript and Node.js',
        'Applied AI and computer vision with Python, OpenCV and TensorFlow',
        'Cloud deployment, containers and security fundamentals',
        'Data cleaning, analysis and Power BI dashboards',
      ]),
      'I am seeking an entry-level software engineering role where I can contribute clean, maintainable code to an agile team and grow into deeper system design and cloud engineering responsibility.',
      'vishalr0585@gmail.com',
      'https://linkedin.com/in/vishalr-codes',
      'https://github.com/vishalr-codes',
      'Chennai, India · Open to UAE opportunities',
      'Open to entry-level software engineering opportunities in India and the UAE.',
      '/resume/Vishal_Resume.pdf',
    )
  }

  if (count('site_settings') === 0) {
    const insertSetting = db.prepare('INSERT INTO site_settings (key, value_json) VALUES (?, ?)')
    insertSetting.run('siteName', J('Vishal R. — Beyond the Interface'))
    insertSetting.run('tagline', J('Building ideas. Engineering experiences. Exploring possibilities.'))
    insertSetting.run('githubUsername', J('vishalr-codes'))
    insertSetting.run('certificateCategories', J([
      'AI and Machine Learning',
      'Cloud Computing',
      'Database',
      'Cybersecurity',
      'Data Analytics',
      'Programming',
      'Professional Development',
    ]))
    insertSetting.run('skillCategories', J([
      'Programming Languages',
      'Frontend',
      'Backend',
      'Databases',
      'Cloud',
      'Artificial Intelligence',
      'Data Analytics',
      'DevOps',
      'Tools',
    ]))
    insertSetting.run('achievementCategories', J([
      'Certification',
      'Academic',
      'Project Milestone',
      'Technical Accomplishment',
      'Internship',
      'Open Source',
    ]))
  }

  if (count('projects') === 0) {
    const insert = db.prepare(`INSERT INTO projects
      (slug, title, category, summary, problem, solution, features_json, stack_json, architecture_json, challenges, learnings, github_url, demo_url, accent, visual, status, featured, sort_order)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)

    const rows = [
      [
        'recallmap',
        'RECALLMAP',
        'Data Governance & Backend Engineering',
        'A Digital Data Afterlife Engine concept for mapping data dependencies, simulating deletion impact, managing deletion workflows, and verifying outcomes with tamper-evident audit evidence.',
        'When a user or organization requests deletion of personal or operational data, teams often cannot see where that data is replicated or referenced. Deletion becomes guesswork, and there is little verifiable evidence that every connected system actually removed it.',
        'RECALLMAP models data sources and lineage as a graph, simulates the blast radius of a deletion request without mutating source data, detects orphaned dependencies, and records execution and verification evidence. The architecture is a modular monolith — a Java/Spring Boot API with a React/TypeScript frontend backed by PostgreSQL.',
        'Registered data-source API; graph-based data lineage service; dependency traversal including shared owners, indirect propagation and cycle detection; deletion impact simulation; orphan detection; audit and verification ledger foundations; routed frontend shell with shared design system.',
        ['Java', 'Spring Boot', 'React', 'TypeScript', 'PostgreSQL', 'Docker', 'Flyway'],
        ['Auth, users & organizations/workspaces', 'Data sources & graph-based lineage engine', 'Simulation & orphan detection modules', 'Asynchronous deletion execution foundations', 'Audit & verification ledger', 'React routed application shell'],
        'Keeping module boundaries clear without premature microservices, and modelling lineage accurately enough to detect indirect propagation and cycles. Equally important: being explicit that demo connectors do not establish real deletion in external systems.',
        'I learned to design bounded modules, write dependency-traversal tests, use Flyway migrations, and document honest development status rather than overstating what a system proves. The Command Center remains a labeled demo and most module pages are route foundations — not yet a production SaaS platform.',
        'https://github.com/vishalr-codes/recallmap',
        '',
        '#526DFF',
        'recallmap',
        'published', 1, 1,
      ],
      [
        'bloodlink',
        'BloodLink',
        'Healthcare & Full-Stack',
        'A smart blood donation and blood-bank management project that helps connect hospitals with donor and blood-bank information during urgent requests.',
        'Emergency blood requests often rely on fragmented records, making it slow to identify eligible donors or nearby blood banks with the required blood group.',
        'BloodLink centralizes donor and blood-bank information in a web application so hospitals can search availability and coordinate requests more quickly.',
        'Donor and blood-bank records; blood-group search and filters; hospital-facing request coordination; database-backed information management.',
        ['TypeScript', 'Web Development', 'Database Management', 'REST APIs'],
        ['Client interface', 'Search and matching layer', 'Relational donor/blood-bank data model', 'Request coordination workflow'],
        'Structuring sensitive healthcare data clearly while keeping the interface usable under time pressure.',
        'Practised database design, search flows, and building a focused full-stack application around a concrete real-world need.',
        'https://github.com/vishalr-codes/BloodLink--Smart-Blood-Donation-Bank-Management',
        '',
        '#D77C71',
        'bloodlink',
        'published', 1, 2,
      ],
      [
        'careerx',
        'CareerX',
        'AI & Full-Stack',
        'An AI-powered career platform that helps job seekers and higher-education aspirants explore personalized career opportunities and academic pathways.',
        'Students and early-career job seekers often face a wide gap between their skills and a clear, actionable career roadmap.',
        'CareerX combines a responsive full-stack web application with Gemini AI to generate personalized career and academic pathway recommendations.',
        'Personalized career and academic pathway recommendations; responsive interface; secure REST APIs; MongoDB persistence; AI-assisted guidance flow.',
        ['Next.js', 'React', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS', 'Gemini AI'],
        ['Next.js/React client', 'Node/Express REST API layer', 'MongoDB document persistence', 'Gemini AI recommendation flow'],
        'Turning open-ended career questions into structured prompts and readable recommendations without overwhelming the user.',
        'Built and deployed an end-to-end full-stack AI application, strengthening my understanding of API security, document data modelling, and AI product UX.',
        'https://github.com/vishalr-codes/CareerX-AI-Powered-Career-Platform',
        '',
        '#9876D5',
        'careerx',
        'published', 1, 3,
      ],
      [
        'isl-text-translator',
        'Indian Sign Language Translator',
        'Computer Vision & Accessibility',
        'A work-in-progress computer vision project to recognize Indian Sign Language gestures from images or video and translate them into readable text.',
        'People who use sign language face communication barriers in digital tools and public systems that expect spoken or written language.',
        'The application uses MediaPipe landmark extraction and a deep-learning gesture classifier to recognize ISL gestures in real time and convert them to text.',
        'Live hand-landmark extraction; gesture classification with TensorFlow/Keras; real-time text output; accessibility-oriented interaction.',
        ['Python', 'OpenCV', 'TensorFlow', 'Keras', 'MediaPipe', 'NumPy'],
        ['Camera/image preprocessing', 'MediaPipe landmark extraction', 'Gesture classification model', 'Text output interface'],
        'Improving recognition accuracy while keeping inference responsive enough for real-time use. Development is ongoing.',
        'Learned how model quality, preprocessing, and user experience constrain each other in accessible AI applications.',
        'https://github.com/vishalr-codes/ISL-Text-Translator',
        '',
        '#48BDB4',
        'isl',
        'published', 1, 4,
      ],
      [
        'zero-trust-network-access-system',
        'Zero Trust Network Access System',
        'Cybersecurity',
        'A security-focused access system that verifies every user and device before granting access to protected applications.',
        'Perimeter-based trust models can allow lateral movement once an attacker is inside a network.',
        'The system enforces identity verification, JWT-based authentication, role-based access control and secure session management before granting access to protected resources.',
        'User and device verification flow; JWT authentication; role-based access control (RBAC); secure session management; protected resource routing.',
        ['Java', 'Python', 'Flask', 'JWT', 'SQLite', 'MySQL', 'JavaScript'],
        ['Client access layer', 'Authentication and policy validation service', 'RBAC enforcement', 'Secure session management'],
        'Translating zero-trust principles into an understandable, usable application without weakening the security model.',
        'Deepened my understanding of trust boundaries, authentication flows, and how security decisions shape architecture.',
        'https://github.com/vishalr-codes/zero-trust-network-access-system',
        '',
        '#D3A65C',
        'ztna',
        'published', 1, 5,
      ],
      [
        'medicine-search-healthcare-management',
        'Medicine Search & Healthcare Management',
        'Healthcare & Databases',
        'A web-based medicine search and healthcare management system for looking up drug information and managing patient and doctor records.',
        'Medicine information and clinical records are often scattered, making lookup and record maintenance cumbersome.',
        'A database-integrated web application that brings medicine lookup together with patient and doctor record management.',
        'Medicine search; detailed drug information; patient and doctor record management; database integration.',
        ['JavaScript', 'HTML', 'CSS', 'SQL'],
        ['Web client', 'Medicine lookup service', 'Relational healthcare records schema'],
        'Organizing related healthcare entities cleanly while keeping lookup fast and understandable.',
        'Practised relational schema design and building database-driven web workflows.',
        'https://github.com/vishalr-codes/Medicine-Search-And-Healthcare-Management',
        '',
        '#48BDB4',
        'health',
        'published', 0, 6,
      ],
      [
        'plant-disease-detection',
        'AI Plant Disease Detection & Plant Care',
        'Computer Vision & AI',
        'An application where users upload a leaf image and receive a disease or healthy classification along with severity, treatment suggestions and preventive care tips.',
        'Farmers and gardeners often lack quick, accessible guidance when identifying plant leaf diseases.',
        'An image-classification application that detects whether a leaf is diseased or healthy and surfaces the disease name, severity and care guidance.',
        'Leaf image upload; disease/healthy classification; disease name and severity output; treatment and prevention suggestions.',
        ['TypeScript', 'Python', 'Machine Learning', 'Computer Vision'],
        ['Image upload interface', 'Vision classification model', 'Care recommendation layer'],
        'Bridging model output and genuinely useful, readable guidance for non-technical users.',
        'Explored practical computer vision product design beyond raw accuracy metrics.',
        'https://github.com/vishalr-codes/AI-Based-Plant-Disease-Detection-Plant-Care',
        '',
        '#9876D5',
        'plant',
        'published', 0, 7,
      ],
    ]

    for (const row of rows) {
      const features = typeof row[6] === 'string'
        ? row[6].split(';').map((s) => s.trim()).filter(Boolean)
        : row[6]
      insert.run(...row.slice(0, 6), J(features), J(row[7]), J(row[8]), ...row.slice(9))
    }
  }

  if (count('certificates') === 0) {
    const insert = db.prepare(`INSERT INTO certificates
      (slug, title, issuer, issue_date, credential_id, credential_url, category, skills_json, description, file_url, file_name, file_type, file_size, featured, status, sort_order)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)

    const base = '/certificates/'
    const rows = [
      ['oracle-ai-vector-search-certified-professional', 'Oracle AI Vector Search Certified Professional', 'Oracle', '2025-09-11', '322155009DB23AIOCP', '', 'AI and Machine Learning', ['AI Vector Search', 'Oracle Database', 'Retrieval'], 'Valid until September 11, 2027.', 'oracle-ai-vector-search-professional.pdf', 'oracle-ai-vector-search-professional.pdf', 'application/pdf', 884745, 1, 'published', 1],
      ['oci-2025-certified-generative-ai-professional', 'Oracle Cloud Infrastructure 2025 Certified Generative AI Professional', 'Oracle', '2025-09-04', '322155009OCI25GAIOCP', '', 'AI and Machine Learning', ['OCI Generative AI', 'Cloud AI', 'LLM Services'], 'Valid until September 04, 2027.', 'oci-generative-ai-professional-2025.pdf', 'oci-generative-ai-professional-2025.pdf', 'application/pdf', 884763, 1, 'published', 2],
      ['oci-2025-certified-ai-foundations-associate', 'Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate', 'Oracle', '2025-09-04', '322139271OCI25AICFA', '', 'Cloud Computing', ['OCI', 'Cloud AI Foundations'], 'Foundational Oracle Cloud Infrastructure AI certification.', 'oci-ai-foundations-associate-2025.pdf', 'oci-ai-foundations-associate-2025.pdf', 'application/pdf', 894899, 1, 'published', 3],
      ['career-essentials-in-generative-ai', 'Career Essentials in Generative AI', 'Microsoft & LinkedIn', '2025-02-14', 'b7f72311d3455b8fbd3d617ac39acfccefe16db5b7ece6be86315d4a3103b188', '', 'AI and Machine Learning', ['Generative AI', 'Artificial Intelligence', 'Computer Ethics'], 'Microsoft and LinkedIn learning path completed (5 hours 43 minutes).', 'microsoft-linkedin-career-essentials-genai.pdf', 'microsoft-linkedin-career-essentials-genai.pdf', 'application/pdf', 84691, 1, 'published', 4],
      ['deloitte-data-analytics-job-simulation', 'Data Analytics & Forensic Technology Job Simulation', 'Deloitte / Forage', '2025-09-09', 'r2AHCnsR5CT83TYwc', 'https://forage.com/', 'Data Analytics', ['Data Analysis', 'Forensic Technology'], 'Practical tasks in data analysis and forensic technology. Enrolment verification code r2AHCnsR5CT83TYwc; issued by Forage.', 'deloitte-data-analytics-job-simulation.pdf', 'deloitte-data-analytics-job-simulation.pdf', 'application/pdf', 123467, 1, 'published', 5],
      ['wipro-java-full-stack', 'Java Full Stack', 'Wipro', '', 'TNext_SE_25_J_252600249', '', 'Programming', ['Java', 'Full Stack'], 'Wipro Java Full Stack program certificate.', 'wipro-java-full-stack.pdf', 'wipro-java-full-stack.pdf', 'application/pdf', 118538, 1, 'published', 6],
      ['infosys-ai-foundation-certification', 'Artificial Intelligence Foundation Certification', 'Infosys Springboard', '2025-02-23', '', 'https://verify.onwingspan.com', 'AI and Machine Learning', ['Artificial Intelligence', 'Foundations'], 'Verify via QR code at verify.onwingspan.com.', 'infosys-ai-foundation-certification.pdf', 'infosys-ai-foundation-certification.pdf', 'application/pdf', 119291, 0, 'published', 7],
      ['aws-foundations-of-prompt-engineering', 'Foundations of Prompt Engineering', 'AWS Skill Builder', '2025-02-20', '', '', 'AI and Machine Learning', ['Prompt Engineering', 'AWS'], 'AWS Skill Builder course completion certificate.', 'aws-foundations-prompt-engineering.pdf', 'aws-foundations-prompt-engineering.pdf', 'application/pdf', 200264, 0, 'published', 8],
      ['novitech-data-analytics-internship', 'Data Analytics Internship Certificate', 'NoviTech R&D Private Limited', '2025-10-05', 'DAINP382', '', 'Professional Development', ['Data Analytics', 'Internship'], 'One-month Data Analytics internship, September 05 to October 05, 2025.', 'novitech-data-analytics-internship.pdf', 'novitech-data-analytics-internship.pdf', 'application/pdf', 252262, 0, 'published', 9],
      ['novitech-power-bi-internship', 'Power BI Internship Certificate', 'NoviTech R&D Private Limited', '2025-09-26', 'PBIIN382', '', 'Data Analytics', ['Power BI', 'Internship'], '21-day Power BI internship, September 05 to September 26, 2025.', 'novitech-power-bi-internship.pdf', 'novitech-power-bi-internship.pdf', 'application/pdf', 259280, 0, 'published', 10],
      ['nptel-introduction-to-internet-of-things', 'Introduction to Internet of Things', 'NPTEL', '2024-10-31', 'NPTEL24CS115S756304585', '', 'Professional Development', ['Internet of Things', '12-week course'], 'Jul–Oct 2024, 12-week course; 3 or 4 credits recommended.', 'nptel-introduction-to-iot.pdf', 'nptel-introduction-to-iot.pdf', 'application/pdf', 1404100, 0, 'published', 11],
      ['api-pentesting-bug-bounty-101', 'API Pentesting & Bug Bounty 101', 'CappricioSec University', '2025-09-22', '8a77444a677fb6c6f5fa', '', 'Cybersecurity', ['API Security', 'Postman', 'Burp Suite', 'SQL'], 'API hacking, authentication/authorization, OOB testing and command injection webinar.', 'cappriciosec-api-pentesting-101.pdf', 'cappriciosec-api-pentesting-101.pdf', 'application/pdf', 1144381, 0, 'published', 12],
    ]

    for (const row of rows) {
      insert.run(row[0], row[1], row[2], row[3], row[4], row[5], row[6], J(row[7]), row[8],
        base + row[9], row[10], row[11], row[12], row[13], row[14], row[15])
    }
  }

  if (count('skills') === 0) {
    const insert = db.prepare('INSERT INTO skills (name, category, level, description, related_projects_json, sort_order) VALUES (?,?,?,?,?,?)')
    const rows = [
      ['Java', 'Programming Languages', 'Practiced', 'Primary backend language used in Spring Boot, RECALLMAP and the ZTNA system.', ['recallmap', 'zero-trust-network-access-system'], 1],
      ['Python', 'Programming Languages', 'Practiced', 'Used for Flask APIs, computer vision pipelines, data cleaning and automation.', ['isl-text-translator', 'zero-trust-network-access-system'], 2],
      ['JavaScript', 'Programming Languages', 'Practiced', 'Client-side application logic across multiple full-stack projects.', ['medicine-search-healthcare-management'], 3],
      ['TypeScript', 'Programming Languages', 'Practiced', 'Typed frontend and full-stack development in React and Next.js.', ['careerx', 'recallmap', 'bloodlink'], 4],
      ['C++', 'Programming Languages', 'Exploring', 'Foundational and academic exposure; not used in production work.', [], 5],
      ['React', 'Frontend', 'Practiced', 'Built routed, responsive interfaces for RECALLMAP, CareerX and BloodLink.', ['recallmap', 'careerx', 'bloodlink'], 6],
      ['Next.js', 'Frontend', 'Practiced', 'Used as the application framework for CareerX.', ['careerx'], 7],
      ['HTML5', 'Frontend', 'Practiced', 'Semantic markup and accessible page structure.', ['medicine-search-healthcare-management'], 8],
      ['CSS3', 'Frontend', 'Practiced', 'Responsive layouts, custom design systems and transitions.', ['medicine-search-healthcare-management'], 9],
      ['Tailwind CSS', 'Frontend', 'Practiced', 'Utility-first styling used in CareerX.', ['careerx'], 10],
      ['Angular', 'Frontend', 'Working knowledge', 'Basic level per resume; academic and exploratory work.', [], 11],
      ['Spring Boot', 'Backend', 'Working knowledge', 'Used for modular backend services and API foundations in RECALLMAP.', ['recallmap'], 12],
      ['Flask', 'Backend', 'Practiced', 'Python REST API development in ZTNA and academic projects.', ['zero-trust-network-access-system'], 13],
      ['Node.js', 'Backend', 'Practiced', 'Server runtime for CareerX REST APIs.', ['careerx'], 14],
      ['Express', 'Backend', 'Practiced', 'REST API framework used with Node.js and MongoDB.', ['careerx'], 15],
      ['REST APIs', 'Backend', 'Practiced', 'Design and implementation of authenticated application APIs.', ['careerx', 'recallmap', 'zero-trust-network-access-system'], 16],
      ['JWT Authentication', 'Backend', 'Practiced', 'Token-based authentication and secure session flows.', ['zero-trust-network-access-system'], 17],
      ['Microservices', 'Backend', 'Exploring', 'Conceptual understanding; RECALLMAP deliberately uses a modular monolith.', ['recallmap'], 18],
      ['MySQL', 'Databases', 'Practiced', 'Relational schema design and queries across academic and healthcare projects.', ['bloodlink', 'zero-trust-network-access-system'], 19],
      ['MongoDB', 'Databases', 'Practiced', 'Document modelling for CareerX.', ['careerx'], 20],
      ['SQLite', 'Databases', 'Practiced', 'Lightweight relational storage in ZTNA and backend tooling.', ['zero-trust-network-access-system'], 21],
      ['PostgreSQL', 'Databases', 'Working knowledge', 'Target relational database for RECALLMAP with Flyway migrations.', ['recallmap'], 22],
      ['AWS', 'Cloud', 'Working knowledge', 'Basic hands-on deployment and serverless exploration during Cloud Computing internship.', [], 23],
      ['Docker', 'DevOps', 'Working knowledge', 'Basic containerization used during internship and RECALLMAP local setup.', ['recallmap'], 24],
      ['Git', 'Tools', 'Practiced', 'Version control across all academic and personal repositories.', [], 25],
      ['GitHub', 'Tools', 'Practiced', 'Public repositories, README documentation and collaboration workflows.', [], 26],
      ['CI/CD', 'DevOps', 'Exploring', 'Conceptual familiarity with automated testing and deployment workflows.', [], 27],
      ['TensorFlow', 'Artificial Intelligence', 'Working knowledge', 'Deep learning model development for gesture and image classification.', ['isl-text-translator'], 28],
      ['Keras', 'Artificial Intelligence', 'Working knowledge', 'Model architecture and training for computer vision projects.', ['isl-text-translator'], 29],
      ['OpenCV', 'Artificial Intelligence', 'Practiced', 'Real-time image and video preprocessing.', ['isl-text-translator'], 30],
      ['MediaPipe', 'Artificial Intelligence', 'Practiced', 'Hand landmark extraction for sign-language recognition.', ['isl-text-translator'], 31],
      ['NumPy', 'Artificial Intelligence', 'Practiced', 'Numerical processing for ML pipelines and data analysis.', ['isl-text-translator'], 32],
      ['Gemini AI', 'Artificial Intelligence', 'Practiced', 'AI-backed recommendation flow in CareerX.', ['careerx'], 33],
      ['Power BI', 'Data Analytics', 'Practiced', 'Dashboards and visual analytics; 21-day NoviTech Power BI internship.', [], 34],
      ['SQL', 'Data Analytics', 'Practiced', 'Analytical querying and data validation in internship and analytics projects.', [], 35],
      ['Excel', 'Data Analytics', 'Practiced', 'Data cleaning and reporting during the NoviTech Data Analytics internship.', [], 36],
    ]
    for (const row of rows) insert.run(row[0], row[1], row[2], row[3], J(row[4]), row[5])
  }

  if (count('education') === 0) {
    db.prepare(`INSERT INTO education (type, title, organization, period, description, technologies_json, responsibilities_json, skills_json, status, sort_order)
      VALUES (?,?,?,?,?,?,?,?,?,?)`).run(
      'education',
      'B.Tech (Honors) in Computer Science and Business Systems',
      'R.M.K. Engineering College',
      '2022 — 2026',
      'CGPA 7.72/10. Focused on software engineering, data structures, business analytics and applying technical problem solving to real systems.',
      J(['Java', 'Python', 'SQL', 'React', 'Spring Boot']),
      J(['Completed coursework in computer science and business systems', 'Led development teams across multiple academic software engineering projects', 'Built end-to-end academic projects in AI, security and full-stack development']),
      J(['Problem Solving', 'System Design Fundamentals', 'Team Leadership', 'Software Engineering']),
      'published', 1,
    )
  }

  if (count('internships') === 0) {
    const insert = db.prepare(`INSERT INTO internships (type, title, organization, location, period, description, responsibilities_json, skills_json, status, sort_order)
      VALUES (?,?,?,?,?,?,?,?,?,?)`)
    insert.run('internship', 'Data Analytics Intern', 'NoviTech R&D Pvt Ltd', 'India', 'Sep 2025 — Oct 2025',
      'Analyzed datasets of 10,000+ records using Python and Excel, improving data accuracy by 15% and supporting more reliable business reporting.',
      J(['Processed and analyzed datasets of 10,000+ records using Python and Excel', 'Identified data inconsistencies and automated recurring data-cleaning tasks in Python', 'Contributed to faster analysis by reducing manual effort']),
      J(['Python', 'Excel', 'Data Cleaning', 'Data Analysis']), 'published', 1)
    insert.run('internship', 'Cloud Computing Intern', 'Nexgen Technology', 'Pondicherry, India', 'Jun 2024 — Jul 2024',
      'Built and deployed applications using AWS and Docker, gaining hands-on experience in cloud deployment, containerization and environment management.',
      J(['Built and deployed applications using AWS and Docker', 'Collaborated with a team to explore serverless architecture and cloud security best practices', 'Supported deployment testing to improve application reliability']),
      J(['AWS', 'Docker', 'Cloud Deployment', 'Serverless Concepts', 'Deployment Testing']), 'published', 2)
    insert.run('virtual_program', 'Power BI Virtual Internship Program', 'NoviTech R&D Pvt Ltd', 'Virtual', 'Sep 2025',
      '21-day structured Power BI internship program (Certificate ID PBIIN382), September 05 to September 26, 2025.',
      J(['Completed 21-day Power BI training program']), J(['Power BI', 'Data Visualization']), 'published', 3)
  }

  if (count('achievements') === 0) {
    const insert = db.prepare('INSERT INTO achievements (title, category, date, description, issuer, link, featured, status, sort_order) VALUES (?,?,?,?,?,?,?,?,?)')
    const rows = [
      ['3rd Place — TEDx Technical Speech', 'Technical Accomplishment', '', 'Recognized with 3rd place for delivering a technology-focused presentation.', 'TEDx', '', 1, 'published', 1],
      ['B.Tech (Honors), CGPA 7.72/10', 'Academic', '2026', 'Graduated with Honors in Computer Science and Business Systems from R.M.K. Engineering College.', 'R.M.K. Engineering College', '', 1, 'published', 2],
      ['Oracle AI Vector Search Certified Professional', 'Certification', '2025-09-11', 'Credential 322155009DB23AIOCP, valid until September 11, 2027.', 'Oracle', '/certificates?highlight=oracle-ai-vector-search-certified-professional', 1, 'published', 3],
      ['OCI 2025 Certified Generative AI Professional', 'Certification', '2025-09-04', 'Credential 322155009OCI25GAIOCP, valid until September 04, 2027.', 'Oracle', '/certificates?highlight=oci-2025-certified-generative-ai-professional', 0, 'published', 4],
      ['Deloitte Data Analytics & Forensic Technology Job Simulation', 'Certification', '2025-09-09', 'Completed practical tasks in data analysis and forensic technology via Forage.', 'Deloitte / Forage', '/certificates?highlight=deloitte-data-analytics-job-simulation', 0, 'published', 5],
      ['Led academic software engineering teams', 'Project Milestone', '2022 — 2026', 'Led development teams across multiple academic software engineering projects.', 'R.M.K. Engineering College', '/projects', 1, 'published', 6],
      ['TOEFL ITP — 574', 'Academic', '', 'Reported in the GitHub profile learning and certifications summary.', 'TOEFL ITP', '', 0, 'published', 7],
      ['16 public GitHub repositories', 'Open Source', '2026', 'Public repositories spanning full-stack applications, AI, security, data analytics and backend systems.', 'GitHub', 'https://github.com/vishalr-codes', 0, 'published', 8],
    ]
    for (const row of rows) insert.run(...row)
  }

  if (count('journey') === 0) {
    const insert = db.prepare('INSERT INTO journey (label, title, description, period, sort_order) VALUES (?,?,?,?,?)')
    const rows = [
      ['01 · Foundation', 'First spark', 'Curiosity about how software shapes everyday life and business decisions led to Computer Science and Business Systems.', 'Before 2022', 1],
      ['02 · Academics', 'Building fundamentals', 'R.M.K. Engineering College (2022–2026): data structures, programming, databases, OOP and business analytics.', '2022 — 2026', 2],
      ['03 · Cloud', 'First internship', 'Cloud Computing Intern at Nexgen Technology: AWS, Docker, deployment testing and serverless exploration.', 'Jun — Jul 2024', 3],
      ['04 · Projects', 'Turning theory into software', 'Built end-to-end academic projects across AI, healthcare, cybersecurity and full-stack development.', '2024 — 2026', 4],
      ['05 · Data', 'Analytics internship', 'Data Analytics Intern at NoviTech R&D: Python automation, data cleaning and reporting on 10,000+ records.', 'Sep — Oct 2025', 5],
      ['06 · Credentials', 'Verifying depth', 'Earned Oracle AI/OCI, Infosys AI Foundation, Wipro Java Full Stack and Microsoft/LinkedIn GenAI credentials.', '2025', 6],
      ['07 · Next', 'Engineering career', 'B.Tech (Honors) graduate seeking an entry-level software engineering role with agile teams.', '2026 →', 7],
    ]
    for (const row of rows) insert.run(...row)
  }
}
