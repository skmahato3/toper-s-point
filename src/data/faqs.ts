export interface FaqEntry {
  id: number;
  category: string;
  question: string;
  answer: string;
}

interface RawPair {
  q: string;
  a: string;
}

const GROUPS: { category: string; items: RawPair[] }[] = [
  {
    category: 'Admissions',
    items: [
      { q: 'How do I apply for admission at Topper’s Point?', a: 'Complete the Online Admission wizard on the /admission page, verify your email/phone with OTP, choose your course, and download your instant fee receipt.' },
      { q: 'Can I book a free demo class before enrolling?', a: 'Yes, click Book Free Demo from the homepage or Contact page to attend a live studio or campus lecture free of charge.' },
      { q: 'What documents are required during admission?', a: 'A recent passport photo, valid government ID proof, and your latest academic marksheet or student ID.' },
      { q: 'Is offline campus admission available?', a: 'Yes, our admissions desk at Sector 5, Salt Lake is open Monday through Saturday from 9:00 AM to 7:00 PM.' },
      { q: 'When do new batches start?', a: 'Fresh cohorts launch on the first and third week of every month across morning, evening, and weekend schedules.' },
      { q: 'Is there an age limit for computer or skill courses?', a: 'No, learners from Class 8 through working professionals are welcome across our foundational and advanced tracks.' },
      { q: 'Can I switch my batch timing after enrolling?', a: 'Yes, one complimentary batch shift per quarter is permitted subject to seat availability.' },
      { q: 'Will I receive an instant admission confirmation?', a: 'Yes, your application number, digital receipt, and student portal activation are issued immediately upon verification.' },
      { q: 'Can students from outside Kolkata enroll?', a: 'Absolutely. Our Live Online and Hybrid batches support learners across India with full HD recordings and printed study material dispatch.' },
      { q: 'How soon after admission do classes start?', a: 'Orientation opens within 24 hours of verified enrollment, with live access aligned to your selected cohort start date.' },
      { q: 'Can I enroll in two programs simultaneously?', a: 'Yes, dual-track enrollees automatically receive a 10% bundle waiver when registering through the admissions desk.' },
      { q: 'Is guardian consent needed for school-level batches?', a: 'Yes, learners under 18 should enter guardian contact details during Step 2 of the online admission form.' },
    ],
  },
  {
    category: 'Courses',
    items: [
      { q: 'Which course categories does Topper’s Point offer?', a: 'We offer Government Exams, AI & Machine Learning, Programming, Computer Courses, School Courses, Digital Marketing, and Skill Development.' },
      { q: 'Are courses taught from beginner level?', a: 'Yes, beginner tracks start with foundational concepts and gradually advance into timed mock exams or production projects.' },
      { q: 'What is the difference between Hybrid and Live Online modes?', a: 'Hybrid blends campus classroom labs with live online streaming and recordings; Live Online is delivered entirely over Zoom and Google Meet.' },
      { q: 'How long are the recorded lecture archives accessible?', a: 'Every enrolled learner retains access to recorded lectures and notes for 12 to 24 months depending on the program.' },
      { q: 'Do programming courses include real projects?', a: 'Yes, every engineering module finishes with a graded portfolio project reviewed by faculty.' },
      { q: 'Is Tally Prime with GST covered practically?', a: 'Yes, learners complete live simulated GST filings, inventory entries, and financial statements on dedicated lab workstations.' },
      { q: 'Are school board courses aligned with CBSE, ICSE, and State Boards?', a: 'Yes, separate problem sets and past-year solved banks cover CBSE, ICSE, and West Bengal Board syllabi.' },
      { q: 'What languages are used in classroom teaching?', a: 'Core instruction is delivered in English with bilingual Hindi and Bengali explanations where helpful.' },
      { q: 'Can I preview the full syllabus before paying?', a: 'Yes, open any course card on the /courses page to expand module-by-module topics and outcomes.' },
      { q: 'How often is the AI and Digital Marketing curriculum updated?', a: 'Every quarter, faculty refresh labs and toolkits to reflect current industry workflows and evaluation practices.' },
      { q: 'Are study materials included in the tuition fee?', a: 'Yes, both downloadable PDFs and printed classroom handbooks are bundled inside your course fee.' },
      { q: 'Do you offer crash courses before major exams?', a: 'Yes, intensive 30-day and 60-day revision sprints open before SSC, Banking, and Board examination cycles.' },
    ],
  },
  {
    category: 'Fees & Scholarships',
    items: [
      { q: 'Are installment payment plans available?', a: 'Yes, programs longer than 4 months can be split into two or three monthly zero-interest installments.' },
      { q: 'Which payment methods are accepted?', a: 'We accept UPI, debit/credit cards, net banking, and Razorpay checkout with automated GST invoices.' },
      { q: 'How do I apply a coupon code?', a: 'Enter codes such as TOPPER15 or FIRST10 during Step 4 of the Online Admission wizard to apply instant fee discounts.' },
      { q: 'What is the Scholarship Aptitude Test?', a: 'It is a free merit test conducted monthly that awards between 15% and 100% tuition waivers to top performers.' },
      { q: 'Can siblings get a fee concession?', a: 'Yes, siblings enrolled simultaneously receive a 10% tuition waiver on the second course.' },
      { q: 'Are there any hidden lab or exam charges?', a: 'No. Classroom labs, mock tests, certificate issuance, and digital study material are included in the listed fee.' },
      { q: 'How do I download my fee receipt?', a: 'Receipts download directly at admission completion and remain archived under Fees in the Student Dashboard.' },
      { q: 'What is your fee refund policy?', a: 'Full details are listed on the /refund page; learners may request eligible refunds within the initial 7-day window prior to accessing full archives.' },
      { q: 'Can scholarship waivers be combined with promo codes?', a: 'Only the single highest eligible discount applies per enrollment.' },
      { q: 'Are student loans or EMI cards supported?', a: 'Yes, major credit cards and education EMI options are available through our checkout partner.' },
      { q: 'Do rank holders receive cash awards or stipends?', a: 'Yes, top 3 cohort rankers receive merit scholarships and convocation honors at our annual function.' },
      { q: 'How do I claim a referral bonus?', a: 'Share your unique referral code from the Student Dashboard; both learners earn tuition credits upon confirmed enrollment.' },
    ],
  },
  {
    category: 'Classes & App',
    items: [
      { q: 'How do I join live online classes?', a: 'Sign in to the Student Dashboard and click Join inside the Live Classes tab for verified Zoom or Google Meet links.' },
      { q: 'What if I miss a live class?', a: 'High-definition recordings and annotated class notes appear inside the portal within 3 hours after the session concludes.' },
      { q: 'How does QR attendance work?', a: 'Campus learners scan or display their unique Student ID QR code for instant verified attendance logging.' },
      { q: 'Can I use the platform offline?', a: 'Yes, our Progressive Web App caches core pages and downloaded PDF notes for smooth low-connectivity review.' },
      { q: 'Does the website support Dark Mode?', a: 'Yes, toggle smoothly between Light and Dark themes from the Explore menu, footer, or any dashboard header.' },
      { q: 'How do I switch between English, Hindi, and Bengali?', a: 'Use the language selector in the Explore menu, footer, or mobile drawer to change interface language immediately.' },
      { q: 'What is the ideal batch size?', a: 'Lab and communication batches cap at 16–20 students, while competitive exam cohorts maintain dedicated mentor pods of 30.' },
      { q: 'Can I ask doubts during live lectures?', a: 'Yes, use voice raise-hand, live chat, or submit screenshots to the Community Discussion Board for faculty replies.' },
      { q: 'Are smartphone browsers supported?', a: 'Yes, every page, mock test, and dashboard works cleanly across desktop, laptop, tablet, and mobile viewports.' },
      { q: 'How do I install the Student App on my phone?', a: 'Open the site in Chrome or Safari and tap Add to Home Screen, or scan the Student App QR code from the homepage.' },
      { q: 'Do parents get separate notifications?', a: 'Yes, parents can log in to the Parent Portal to inspect attendance percentages, exam scores, and institute notices.' },
      { q: 'How fast is technical support for login issues?', a: 'Our helpdesk responds within 2 working hours via WhatsApp, email, or phone.' },
    ],
  },
  {
    category: 'Exams & Mock Tests',
    items: [
      { q: 'Are weekly mock tests mandatory?', a: 'They are strongly recommended; regular attendance tracks directly to our 98% success outcome.' },
      { q: 'Can I take a free sample mock test right now?', a: 'Yes, visit /mock-tests to try timed Quantitative Aptitude and AI & Programming quizzes with instant grading.' },
      { q: 'Do mock tests follow real CBT exam timers?', a: 'Yes, every full-length paper includes countdown timers, question palettes, and automatic submission.' },
      { q: 'Are detailed answer explanations included?', a: 'Yes, immediately after submitting any test you can review step-by-step explanations for every question.' },
      { q: 'How does the Leaderboard work?', a: 'Top scores and accuracy rates automatically rank inside the live Leaderboard across cohorts.' },
      { q: 'Do mock tests simulate negative marking?', a: 'Yes, government exam papers apply authentic exam-pattern negative marking so pacing matches real exam day.' },
      { q: 'Can I retake a mock test for revision?', a: 'Yes, practice quizzes allow unlimited retakes, while ranked cohort attempts record your first official score.' },
      { q: 'How is performance analytics calculated?', a: 'The Student Dashboard plots weekly score trends, accuracy ratios, and attendance consistency using interactive charts.' },
      { q: 'Are sectional tests available separately?', a: 'Yes, learners can drill Quant, Reasoning, English, GK, SQL, or Python individually.' },
      { q: 'How do I prepare for descriptive writing papers?', a: 'Weekly essays and précis drafts are manually graded with inline faculty feedback inside the Assignments tab.' },
      { q: 'When are mock test keys published?', a: 'Objective answer keys publish immediately after submission; essay evaluations publish within 72 hours.' },
      { q: 'Are previous 10–15 years solved papers provided?', a: 'Yes, organized PDF archives live inside the /downloads center and Student Dashboard.' },
    ],
  },
  {
    category: 'Results & Certificates',
    items: [
      { q: 'How do I check my exam result online?', a: 'Visit /results and enter your roll number (for example, TP-2026-101) to view and print your verified marksheet.' },
      { q: 'Can I download or print my marksheet as a PDF?', a: 'Yes, click Download / Print on any loaded result sheet for a clean print-ready A4 layout.' },
      { q: 'How do employers verify a Topper’s Point certificate?', a: 'They can scan the printed QR code or enter the certificate number (e.g., TP-CERT-2026-8841) on /certificates.' },
      { q: 'Is the certificate valid for private and government applications?', a: 'Yes, our ISO-recognized completion diplomas are verified online 24/7 with unique serial numbers.' },
      { q: 'What if there is a spelling mistake on my certificate?', a: 'Contact admissions@topperspoint.edu with ID proof; corrected certificates are re-issued within 3 working days.' },
      { q: 'How soon are certificates issued after course completion?', a: 'Within 7 working days of passing the final capstone or assessment exam.' },
      { q: 'What is the minimum percentage to earn Distinction?', a: 'A cumulative score of 85% or above with at least 80% attendance qualifies for Distinction honors.' },
      { q: 'Are hard-copy certificates framed and handed out?', a: 'Yes, physical embossed copies are awarded at campus or dispatched by registered courier.' },
      { q: 'Can I link my certificate on LinkedIn?', a: 'Yes, copy your certificate verification ID and add Topper’s Point as the issuing organization.' },
      { q: 'What does a QR scan display?', a: 'Scanning opens the verification lookup link matching the unique certificate serial code.' },
      { q: 'Where are historical exam results stored?', a: 'All published cohort marksheets stay permanently searchable by roll number.' },
      { q: 'Do I get a separate Student ID Card?', a: 'Yes, your digital QR-enabled Student ID Card is generated automatically inside the Student Dashboard.' },
    ],
  },
  {
    category: 'Faculty & Mentorship',
    items: [
      { q: 'Who leads the academic team at Topper’s Point?', a: 'Founder & Academic Director Prof. Vikramaditya Roy (IIT Kharagpur) and Dr. Ananya Sen (IISc Bangalore) lead our core tracks.' },
      { q: 'How experienced are your instructors?', a: 'Senior mentors bring 9 to 18+ years of classroom teaching, research, or industry engineering experience.' },
      { q: 'Are 1-on-1 mentorship sessions available?', a: 'Yes, learners can schedule monthly progress reviews and study calendar resets with assigned mentors.' },
      { q: 'Can I view faculty qualifications before enrolling?', a: 'Yes, the /faculty page details credentials, specializations, achievements, and social profiles for each mentor.' },
      { q: 'How do teachers track student attendance?', a: 'Through the dedicated Teacher Dashboard with one-click attendance updates synced live to student and parent views.' },
      { q: 'Do mentors review GitHub portfolios and resumes?', a: 'Yes, engineering and marketing faculty conduct live portfolio reviews before placement drives.' },
      { q: 'Are guest lectures hosted regularly?', a: 'Yes, monthly keynotes feature former civil service selections, staff engineers, and industry founders.' },
      { q: 'Can students request extra doubt clinics before exams?', a: 'Yes, weekend marathon doubt studios are scheduled prior to major national and board examinations.' },
      { q: 'How are faculty ratings collected?', a: 'Anonymous end-of-module feedback surveys keep every instructor rated transparently around 4.8–4.9.' },
      { q: 'Do teachers publish notices directly to students?', a: 'Yes, urgent schedules and syllabus updates appear immediately on the Notice Board and dashboard feed.' },
      { q: 'Will I have the same mentor throughout my batch?', a: 'Yes, consistent subject mentors stay with each cohort from orientation through final assessment.' },
      { q: 'How can educators apply to join the faculty?', a: 'Send your CV and teaching demo link to admissions@topperspoint.edu with the subject "Faculty Application".' },
    ],
  },
  {
    category: 'Placements & Careers',
    items: [
      { q: 'Does Topper’s Point provide placement assistance?', a: 'Yes, our Placement Cell connects eligible graduates with partner IT firms, accounting teams, and growth agencies.' },
      { q: 'Where can I browse current jobs and internships?', a: 'Visit the /careers page for verified internship and entry-level roles with direct in-app applications.' },
      { q: 'Is there a built-in Resume Builder?', a: 'Yes, the /careers page includes a live interactive Resume Builder with clean PDF export via print.' },
      { q: 'Do you conduct mock HR and technical interviews?', a: 'Yes, every career-track cohort completes recorded mock panel interviews with structured scorecards.' },
      { q: 'Are internships paid?', a: 'Many partner tech and digital marketing internships offer monthly stipends based on evaluation performance.' },
      { q: 'Do government exam students receive interview prep?', a: 'Yes, Tier-2/Tier-3 qualifiers receive free personality test and panel communication drills.' },
      { q: 'How many hiring partners collaborate with the institute?', a: 'Over 65 regional and national employers regularly review candidate portfolios from our graduating batches.' },
      { q: 'Can alumni continue using the Job Portal?', a: 'Yes, alumni keep lifetime access to job board listings and community networking.' },
      { q: 'What portfolio strength is expected for AI roles?', a: 'Graduates finish with 3–4 documented applications featuring clean code, evaluation benchmarks, and deployed demos.' },
      { q: 'Are soft skills included with technical courses?', a: 'Yes, resume writing, LinkedIn positioning, and presentation clarity are woven into capstone weeks.' },
      { q: 'Is placement guaranteed?', a: 'No credible institute guarantees a job; we guarantee rigorous training, interview prep, and continuous referral access.' },
      { q: 'Can I book a career counseling call before picking a course?', a: 'Yes, request a free counseling call via the Contact page or chat with our AI Academic Advisor.' },
    ],
  },
  {
    category: 'Technical & Portal',
    items: [
      { q: 'What are the Student, Teacher, Parent, and Admin portals?', a: 'Role-specific dashboards tailored to learning materials, attendance/marks management, child progress tracking, and institute administration.' },
      { q: 'How is my account password protected?', a: 'All passwords are salted and hashed on the server using scrypt, and sessions use signed Bearer tokens kept securely in memory.' },
      { q: 'Can the Admin change the default login credentials?', a: 'Yes, signed-in admins are prompted to update username and password directly inside Settings → Security Credentials.' },
      { q: 'How do I use Voice Search on the site?', a: 'Press Ctrl+K (or click Search in the Explore menu) and tap the microphone button on supported browsers.' },
      { q: 'What can the AI Academic Advisor answer?', a: 'Powered by Gemini on the server, it answers questions about course fit, fees, coupons, syllabus, exam tips, and institute pages.' },
      { q: 'Is the database backed up regularly?', a: 'Administrators can trigger an instant JSON backup export directly from the Admin Panel → Backup tab.' },
      { q: 'How do I report a broken link or bug?', a: 'Submit details through the Contact form and our engineering team resolves portal issues promptly.' },
      { q: 'Does the site support keyboard navigation?', a: 'Yes, interactive buttons, modals, tabs, and links support focus-visible outlines and Escape-key dismissal.' },
      { q: 'Can I delete my forum post or update profile info?', a: 'Contact the admin desk or submit an update request through your dashboard support panel.' },
      { q: 'Why does the session ask me to sign in again after reload?', a: 'For stronger security, session tokens are intentionally kept in React memory rather than persistent browser storage.' },
      { q: 'Are cookies used on Topper’s Point?', a: 'Only essential local preferences (theme choice, language, and cookie consent dismissal) are stored locally.' },
      { q: 'How do I contact support outside office hours?', a: 'Send a message on WhatsApp, email admissions@topperspoint.edu, or ask the 24/7 AI Academic Advisor widget.' },
    ],
  },
];

export const FAQ_CATEGORIES = ['All', ...GROUPS.map((g) => g.category)];

export const ALL_FAQS: FaqEntry[] = GROUPS.flatMap((group) =>
  group.items.map((item) => ({
    id: 0,
    category: group.category,
    question: item.q,
    answer: item.a,
  }))
).map((entry, idx) => ({ ...entry, id: idx + 1 }));
