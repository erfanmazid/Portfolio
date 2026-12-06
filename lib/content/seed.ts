import type { SiteContent } from "./schema";

export const seedContent: SiteContent = {
  schemaVersion: 1,
  profile: {
    name: "عرفان مزیدآبادی",
    role: "Front End Developer",
    bio: [
      "دنیای توسعه وب برای من ترکیبی از خلاقیت و حل مسئله است. همیشه در حال یادگیریم و هر چالشی رو فرصتی برای بهتر شدن می‌بینم. با HTML، CSS، JavaScript، TypeScript، React و Next.js کار می‌کنم و سعی دارم تجربه‌های کاربری روان و جذابی بسازم.",
      "عاشق اینم که چیزهای جدید کشف کنم، مهارتم رو بهتر کنم و پروژه‌هایی بسازم که هم کاربردی باشن و هم قشنگ. مسیرم تازه شروع شده، ولی با هر خط کد، یک قدم به جلو برمی‌دارم!",
    ],
    location: "ایران - تهران",
    email: "erfanmazidm@gmail.com",
    phone: "09354687677",
    avatar: null,
    githubUrl: "https://github.com/erfanmazid",
    linkedinUrl: "https://www.linkedin.com/in/erfanmazidabadi/",
    siteDescription: "پورتفولیوی عرفان مزیدآبادی، توسعه‌دهندهٔ فرانت‌اند، شامل نمونه‌کارها و رزومه.",
  },
  services: [
    { id: "coding", order: 0, title: "طراحی و توسعه وب", description: "ساخت وبسایت‌های سریع، مدرن و کارآمد" },
    { id: "ui", order: 1, title: "رابط کاربری (UI) و تجربه کاربری (UX)", description: "ایجاد طراحی‌های جذاب و کاربردی که استفاده از آن‌ها لذت‌بخش باشد" },
    { id: "web-page", order: 2, title: "بهینه‌سازی و بهبود عملکرد", description: "افزایش سرعت، سئو و تجربه کاربری برای وبسایت‌" },
  ],
  skills: [
    ["html", "HTML"], ["css", "CSS"], ["js", "JavaScript"], ["ts", "TypeScript"],
    ["react", "React"], ["nextjs", "Next.js"], ["postman", "Postman"], ["figma", "Figma"],
  ].map(([id, title], order) => ({ id, title, order })),
  projects: [],
  articles: [],
  resume: { entries: [], pdfId: null },
};
