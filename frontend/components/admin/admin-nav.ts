export type AdminNavItem = {
  href: string;
  label: string;
  demoOnly?: boolean;
};

export type AdminNavGroup = {
  section: string;
  items: AdminNavItem[];
};

export const ADMIN_NAV: AdminNavGroup[] = [
  {
    section: "Overview",
    items: [{ href: "/portal/admin", label: "Dashboard" }],
  },
  {
    section: "People",
    items: [
      { href: "/portal/admin/students", label: "Students" },
      { href: "/portal/admin/guardians", label: "Guardians" },
      { href: "/portal/admin/staff", label: "Staff" },
    ],
  },
  {
    section: "Academics",
    items: [
      { href: "/portal/admin/branches", label: "Branches" },
      { href: "/portal/admin/courses", label: "Courses" },
      { href: "/portal/admin/batches", label: "Batches" },
      { href: "/portal/admin/enrollments", label: "Enrollments" },
      { href: "/portal/admin/sessions", label: "Sessions" },
    ],
  },
  {
    section: "Money",
    items: [
      { href: "/portal/admin/invoices", label: "Invoices" },
      { href: "/portal/admin/payments", label: "Payments" },
      { href: "/portal/admin/receipts", label: "Receipts" },
      { href: "/portal/admin/fee-plans", label: "Fee plans" },
      { href: "/portal/admin/offline-pay", label: "Offline pay" },
    ],
  },
  {
    section: "Ops",
    items: [
      { href: "/portal/admin/attendance", label: "Attendance" },
      { href: "/portal/admin/enquiries", label: "Enquiries" },
      { href: "/portal/admin/demo-bookings", label: "Demo bookings" },
      { href: "/portal/admin/broadcasts", label: "Broadcasts" },
      { href: "/portal/admin/certificates", label: "Certificates" },
      { href: "/portal/admin/audit", label: "Audit log" },
    ],
  },
  {
    section: "Content",
    items: [
      { href: "/portal/admin/pages", label: "Pages" },
      { href: "/portal/admin/gallery", label: "Gallery" },
      { href: "/portal/admin/events", label: "Events" },
      { href: "/portal/admin/testimonials", label: "Testimonials" },
    ],
  },
  {
    section: "LMS",
    items: [
      { href: "/portal/admin/lms/lessons", label: "Lessons" },
      { href: "/portal/admin/lms/quizzes", label: "Quizzes" },
    ],
  },
  {
    section: "Demo",
    items: [{ href: "/portal/admin/demo-outbox", label: "Demo outbox", demoOnly: true }],
  },
];

export function adminPathActive(pathname: string, href: string) {
  if (href === "/portal/admin") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function adminPageTitle(pathname: string) {
  for (const group of ADMIN_NAV) {
    for (const item of group.items) {
      if (adminPathActive(pathname, item.href)) return item.label;
    }
  }
  if (pathname.includes("/students/create")) return "Enroll student";
  if (pathname.includes("/students/")) return "Student record";
  if (pathname.includes("/staff/create")) return "Add staff";
  if (pathname.includes("/branches/create")) return "Add branch";
  if (pathname.includes("/pages/create")) return "New page";
  if (pathname.includes("/pages/")) return "Edit page";
  return "Admin";
}
