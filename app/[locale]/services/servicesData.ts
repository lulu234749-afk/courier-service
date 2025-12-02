// app/en/services/servicesData.ts

export interface Service {
  id: number;
  title: string;
  description: string;
  icon?: string; // optional
  link?: string; // optional
}

export const servicesData: Service[] = [
  {
    id: 1,
    title: "Web Development",
    description: "We build fast, responsive, modern websites...",
    icon: "/icons/web.svg",
    link: "/en/services/web-development",
  },
  {
    id: 2,
    title: "Mobile Apps",
    description: "Custom mobile applications for iOS and Android...",
    icon: "/icons/mobile.svg",
    link: "/en/services/mobile-apps",
  },
  {
    id: 3,
    title: "UI/UX Design",
    description: "Designing beautiful and functional interfaces...",
    icon: "/icons/design.svg",
  },
  // Add more services as needed
];
