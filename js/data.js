/* ==========================================================================
   EDIT THIS FILE to change your content. No other file needs touching.

   - Anything in [square brackets] is a placeholder. Replace it.
   - Leave a link as '' and the page shows it as "not added yet" instead of a
     fake working link.
   - status for projects: 'Concept' | 'In Development' | 'Completed'
   - status for skills:   'build' (Building with) | 'learn' (Learning) | 'explore' (Exploring)
   ========================================================================== */

window.PORTFOLIO = {

  person: {
    name: 'Winston Mejos',           // shown in nav, footer, copyright
    initials: 'W.M',                 // monogram
    availability: 'Open to internship · Jan–May 2027',
    email: 'mejoswinston96@gmail.com',
    emailIsPlaceholder: false,
  },

  // About section "spec list". Replace the placeholders.
  facts: [
    { label: 'Education', value: 'ICI College — BS Information Systems (BSIS), 4th year' },
    { label: 'Based in',  value: 'Santa Maria, Philippines' },
    { label: 'Recognition', value: 'Capstone runner-up' },
    { label: 'Interests', value: 'Web apps, database-driven systems, interface design' },
    { label: 'Seeking',   value: 'Internship, Jan–May 2027 (500 hours): software dev, web dev, or UI/UX' },
  ],

  // Leave url '' until you have a real profile. Empty = shown as "add link".
  socials: [
    { label: 'LinkedIn', url: '' },   // e.g. 'https://www.linkedin.com/in/your-handle'
    { label: 'GitHub',   url: 'https://github.com/mejoswinston96-dotcom' },
  ],

  // Optional: paste a Formspree (or similar) endpoint to make the contact form really send.
  // Example: 'https://formspree.io/f/xxxxxxx'. Leave '' and the form validates but does NOT send.
  formEndpoint: '',

  // Scroll film. Leave video empty to use the drawn animation.
  // To use your own clip: put an .mp4 in assets/video/ and set video: 'assets/video/film.mp4'
  film: { video: '', poster: '' },

  skills: [
    { group: 'Frontend', items: [
      { name: 'HTML',       status: 'build',   note: 'Semantic markup for pages and forms.' },
      { name: 'CSS',        status: 'build',   note: 'Layout, responsive design, interface styling.' },
      { name: 'JavaScript', status: 'build',   note: 'Interactivity and form validation.' },
      { name: 'Bootstrap',  status: 'learn',   note: 'Quick responsive layouts.' },
    ]},
    { group: 'Backend', items: [
      { name: 'PHP',                  status: 'build', note: 'Server-side logic.' },
      { name: 'CodeIgniter',          status: 'learn', note: 'MVC PHP framework.' },
      { name: 'Database integration', status: 'build', note: 'Connecting application code to a database.' },
    ]},
    { group: 'Database', items: [
      { name: 'MySQL',      status: 'build', note: 'Schema design and queries.' },
      { name: 'PostgreSQL', status: 'learn', note: 'Relational database behind TaskFlow.' },
      { name: 'SQL Server', status: 'learn', note: 'Relational database for desktop apps.' },
    ]},
    { group: 'Full-stack JavaScript', items: [
      { name: 'React',      status: 'learn', note: 'Component-based interfaces.' },
      { name: 'TypeScript', status: 'learn', note: 'Typed JavaScript for the app and API.' },
      { name: 'Node.js',    status: 'learn', note: 'Express API for TaskFlow.' },
    ]},
    { group: 'Programming', items: [
      { name: 'C#',            status: 'build', note: 'Desktop application logic.' },
      { name: 'Windows Forms', status: 'build', note: 'Desktop UI, DataGridView record management.' },
    ]},
    { group: 'Design & tooling', items: [
      { name: 'Figma',              status: 'learn',   note: 'Wireframes and interface mockups.' },
      { name: 'Visual Studio',      status: 'build',   note: 'C# and desktop development.' },
      { name: 'Visual Studio Code', status: 'build',   note: 'Web development editor.' },
      { name: 'Git & GitHub',       status: 'explore', note: 'Version control and sharing code.' },
    ]},
  ],

  // Skill names in "tech" must match skill names above to appear in the skill readout.
  projects: [
    {
      title: 'Pet Vaccination Tracking and Monitoring Information System with Automated SMS Reminders for Doc Jen Veterinary Clinic',
      category: 'Web application · Healthcare · Capstone',
      badge: 'Capstone runner-up',   // optional: shows a badge in the project panel
      year: '[Year]',
      status: 'Completed',
      summary: 'A web-based veterinary information system for Doc Jen Veterinary Clinic that manages pet vaccination records, monitors schedules, and sends automated SMS reminders.',
      problem: 'Vaccination records and due dates are easy to lose track of when they live on paper or scattered files. Missed schedules put pets at risk and make follow-ups hard for clinics.',
      role: 'Project documentation: I handled the documentation side of the team\'s work.',
      features: [
        'Pet and owner record management',
        'Vaccination schedule tracking and monitoring',
        'Automated SMS reminders for upcoming vaccinations',
      ],
      tech: ['PHP', 'CodeIgniter', 'MySQL', 'JavaScript'],
      image: '',        // e.g. 'assets/img/pet-vax.jpg'. Empty shows a wireframe placeholder.
      liveUrl: 'https://docjenveterinaryclinic.ct.ws/auth/login.php',
      sourceUrl: '',    // empty = shown as "Not added yet"
    },
    {
      title: 'Agape Coffee Point of Sale System',
      category: 'Web application · Retail',
      year: '2026',
      status: 'In Development',
      summary: 'A web-based point-of-sale system for a coffee shop: fast cashier ordering, stock tracking and sales reports for the owner. Version 1 works end to end; sizes, add-ons and forecasting are next.',
      problem: 'Small cafés need to record sales, watch stock levels and see how the business is doing without juggling separate tools.',
      role: 'Full-stack developer: front end, back end and database.',
      features: [
        'Cashier screen: tap-to-order menu, cash and GCash payments, Senior/PWD discount, printable receipt',
        'Inventory with low-stock alerts, restocking and a full stock log',
        'Admin reports: sales by day, best sellers, by cashier and payment method, CSV export',
        'Role-based login (admin and cashier) with hashed passwords, CSRF protection and server-side price checks',
      ],
      tech: ['PHP', 'CodeIgniter 3', 'MySQL', 'JavaScript'],
      image: 'assets/img/agape-pos-cashier.webp',
      imageAlt: 'Agape Coffee POS cashier screen with a menu grid and an order being rung up',
      gallery: [
        { src: 'assets/img/agape-pos-reports.webp',   alt: 'Sales report with daily totals, best sellers and cashier breakdown' },
        { src: 'assets/img/agape-pos-inventory.webp', alt: 'Inventory screen with stock levels and low-stock status' },
        { src: 'assets/img/agape-pos-receipt.webp',   alt: 'Printable receipt with Senior/PWD discount' }
      ],
      imageNote: 'Screenshots use sample data. The live demo runs in your browser on the same sample data (the real system uses PHP and MySQL), so changes are not saved.',
      liveUrl: 'demos/agape/login.html',
      sourceUrl: '',
    },
    {
      title: 'TaskFlow: Project and Task Management App',
      category: 'Web application · Productivity',
      year: '2026',
      status: 'In Development',
      summary: 'A multi-user project and task manager with a drag-and-drop Kanban board, list and calendar views, analytics and team invitations. The full-stack build runs end to end locally; email delivery and hosting are next.',
      problem: 'Teams lose track of who is doing what and when it is due when work is spread over chats and spreadsheets. TaskFlow keeps projects, tasks, deadlines and comments in one place with clear roles.',
      role: 'Full-stack developer: React front end, Express API and PostgreSQL database.',
      features: [
        'Kanban board with drag-and-drop that saves your order, plus sortable list and calendar views',
        'Workspaces, projects and roles (owner, admin, member, viewer) with invitations',
        'Subtasks, comments, labels, file attachments, notifications and overdue tracking',
        'Dashboard and analytics, light and dark mode, responsive layout',
        'Cookie sessions with CSRF protection, hashed passwords, validated input and 23 automated API tests',
      ],
      tech: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
      image: 'assets/img/taskflow-board.webp',
      imageAlt: 'TaskFlow Kanban board with columns of task cards',
      gallery: [
        { src: 'assets/img/taskflow-dashboard.webp', alt: 'TaskFlow dashboard with task counts and upcoming work' },
        { src: 'assets/img/taskflow-analytics.webp', alt: 'TaskFlow analytics charts' },
        { src: 'assets/img/taskflow-mobile.webp',    alt: 'TaskFlow board on a phone-sized screen' }
      ],
      imageNote: 'Screenshots use demo data. The live demo runs in your browser on sample data (the real app uses Node and PostgreSQL), so changes reset on refresh.',
      liveUrl: 'demos/taskflow/index.html',
      sourceUrl: '',
    },
  ],
};
