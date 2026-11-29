import {
  Award,
  BarChart3,
  BookOpen,
  BriefcaseBusiness,
  Code2,
  GraduationCap,
  Laptop,
  MonitorSmartphone,
  Palette,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";

export const landingStats = [
  {
    value: "1,200+",
    label: "Active students",
  },
  {
    value: "25+",
    label: "Professional courses",
  },
  {
    value: "40+",
    label: "Expert instructors",
  },
  {
    value: "94%",
    label: "Course completion",
  },
];

export const courses = [
  {
    title: "Full-Stack Development",
    description:
      "Build modern web applications using React, Next.js, Node.js, and SQL.",
    duration: "24 weeks",
    level: "Intermediate",
    icon: Code2,
    color: "#2563EB",
    backgroundColor: "#EFF6FF",
  },
  {
    title: "UI/UX Design",
    description:
      "Create accessible and engaging user experiences using modern design tools.",
    duration: "16 weeks",
    level: "Beginner",
    icon: Palette,
    color: "#7C3AED",
    backgroundColor: "#F5F3FF",
  },
  {
    title: "Data Analytics",
    description:
      "Analyze data, create dashboards, and transform information into insights.",
    duration: "20 weeks",
    level: "Intermediate",
    icon: BarChart3,
    color: "#0891B2",
    backgroundColor: "#ECFEFF",
  },
];

export const academyFeatures = [
  {
    title: "Experienced instructors",
    description:
      "Learn from instructors with practical experience and structured course plans.",
    icon: UserCheck,
  },
  {
    title: "Practical learning",
    description:
      "Strengthen every concept through assignments, projects, and guided practice.",
    icon: Laptop,
  },
  {
    title: "Progress tracking",
    description:
      "Monitor attendance, course progress, assessments, and certificates.",
    icon: BarChart3,
  },
  {
    title: "Career preparation",
    description:
      "Develop portfolio-ready projects and skills aligned with professional work.",
    icon: BriefcaseBusiness,
  },
  {
    title: "Learning resources",
    description:
      "Access schedules, materials, announcements, and course resources in one place.",
    icon: BookOpen,
  },
  {
    title: "Secure platform",
    description:
      "Role-based access keeps student, teacher, and administrative information protected.",
    icon: ShieldCheck,
  },
];

export const howItWorksSteps = [
  {
    number: "01",
    title: "Create your account",
    description:
      "Register as a student or teacher by providing the required information.",
  },
  {
    number: "02",
    title: "Get approved",
    description:
      "The academy verifies the registration before activating access.",
  },
  {
    number: "03",
    title: "Choose a course",
    description:
      "Explore available courses and enroll in the program that matches your goals.",
  },
  {
    number: "04",
    title: "Start learning",
    description:
      "Access classes, schedules, materials, attendance records, and progress reports.",
  },
];

export const testimonials = [
  {
    content:
      "The structured learning path and practical assignments helped me understand development concepts clearly.",
    name: "Academy student",
    program: "Full-Stack Development",
  },
  {
    content:
      "Having schedules, learning resources, attendance, and announcements in one platform makes learning easier to manage.",
    name: "Academy student",
    program: "UI/UX Design",
  },
  {
    content:
      "The course structure balances guided instruction with practical work and measurable progress.",
    name: "Academy student",
    program: "Data Analytics",
  },
];

export const supportingHighlights = [
  {
    icon: GraduationCap,
    label: "Structured learning",
  },
  {
    icon: Users,
    label: "Expert guidance",
  },
  {
    icon: MonitorSmartphone,
    label: "Learn from anywhere",
  },
  {
    icon: Award,
    label: "Course certificates",
  },
];