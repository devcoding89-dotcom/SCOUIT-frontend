export const institution = {
  name: "STOICS EDUCATIONAL INSTITUTE AND SERVICES",
  tagline: "Education is not just knowledge, it is formation.",
  address: "Gbagba, Walworth School, Ilorin, Kwara State, Nigeria.",
  telephone: "09132179294",
  whatsapp: "+2349155149140",
  whatsappDigits: "2349155149140",
  email: "stoicseducationalinstitute@gmail.com",
  director: "Samuel Victor Ajibade (Theoakoustos)",
  directorTitle:
    "Founder and Director, STOICS Educational Institute and Services.",
  description:
    "Stoics is a learning and development institute providing structured academic support for learners locally and internationally.",
  learningPathways:
    "It supports basic education, secondary education, college and university pathways through offline and online learning support, including home lessons.",
  mission:
    "Its mission includes academic excellence, character development, discipline, confidence, literacy and leadership.",
} as const;

export type DepartmentStatus = "published" | "draft";

export type Department = {
  slug: string;
  name: string;
  status: DepartmentStatus;
  introduction?: string;
  services?: string[];
  programmes?: string[];
  targetLearners?: string;
  duration?: string;
  fees?: string;
};

export const departments: Department[] = [
  {
    slug: "academic-and-tutorial-services",
    name: "Academic and Tutorial Services",
    status: "published",
    introduction: institution.learningPathways,
    services: [
      "Structured academic support",
      "Offline and online learning support",
      "Home lessons",
    ],
    targetLearners:
      "Learners pursuing basic education, secondary education, college and university pathways, locally and internationally.",
  },
  {
    slug: "language-literacy-and-communication-centre",
    name: "Language, Literacy and Communication Centre",
    status: "published",
    introduction:
      "Literacy is part of the institute's stated mission. Further details about this department's services and programmes are awaiting institute confirmation.",
  },
  {
    slug: "teacher-training-and-educational-development",
    name: "Teacher Training and Educational Development",
    status: "draft",
  },
  {
    slug: "cbt-examination-and-registration-services",
    name: "CBT, Examination and Registration Services",
    status: "draft",
  },
  {
    slug: "online-education",
    name: "Online Education",
    status: "published",
    introduction:
      "Stoics supports learners locally and internationally through online learning support.",
    services: ["Online learning support"],
    targetLearners: "Learners locally and internationally.",
  },
  {
    slug: "leadership-character-and-personal-development",
    name: "Leadership, Character and Personal Development",
    status: "draft",
  },
  {
    slug: "career-guidance-and-student-development",
    name: "Career Guidance and Student Development",
    status: "draft",
  },
  {
    slug: "educational-events-and-programmes",
    name: "Educational Events and Programmes",
    status: "draft",
  },
  {
    slug: "publications-and-learning-resources",
    name: "Publications and Learning Resources",
    status: "draft",
  },
  {
    slug: "educational-consultancy",
    name: "Educational Consultancy",
    status: "draft",
  },
];

export const publishedDepartments = departments.filter(
  (department) => department.status === "published",
);

export const getDepartment = (slug: string) =>
  departments.find((department) => department.slug === slug);
