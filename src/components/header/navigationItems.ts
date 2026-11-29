type NavigationItem = {
  label: string;
  icon: string;
} & (
  | { href: string; subItems?: never }
  | { href?: never; subItems: NavigationSubItem[] }
);

type NavigationSubItem = {
  label: string;
  href: string;
};

export const navigationItems: NavigationItem[] = [
  {
    label: "Start",
    href: "https://newsify-nds.de",
    icon: "/images/branding/icons/Icons_Newsify_Home.svg",
  },
  {
    label: "Hot News",
    href: "https://newsify-nds.de/#hot-news",
    icon: "/images/branding/icons/Icons_Newsify_HotNews.svg",
  },
  {
    label: "Videos",
    href: "https://newsify-nds.de/#videos",
    icon: "/images/branding/icons/Icons_Newsify_Video.svg",
  },
  {
    label: "Regional",
    href: "https://newsify-nds.de/#regional",
    icon: "/images/branding/icons/Icons_Newsify_Region.svg",
  },
  {
    label: "Freizeit",
    href: "https://newsify-nds.de/#freizeit",
    icon: "/images/branding/icons/Icons_Newsify_Freizeit.svg",
  },
  {
    label: "Events",
    href: "/",
    icon: "/images/branding/icons/Icons_Newsify_Veranstaltung.svg",
  },
  {
    label: "Sport",
    href: "https://newsify-nds.de/#sport",
    icon: "/images/branding/icons/Icons_Newsify_Sport.svg",
  },
  {
    label: "Orte",
    icon: "/images/branding/icons/Icons_Newsify_Region_2.svg",
    subItems: [
      {
        label: "Braunschweig",
        href: "https://newsify-nds.de/braunschweig/",
      },
      {
        label: "Helmstedt",
        href: "https://newsify-nds.de/helmstedt/",
      },
      {
        label: "Königslutter",
        href: "https://newsify-nds.de/koenigslutter/",
      },
      {
        label: "Schöningen",
        href: "https://newsify-nds.de/schoeningen/",
      },
      {
        label: "Schöppenstedt",
        href: "https://newsify-nds.de/schoeppenstedt/",
      },
      {
        label: "Wolfenbüttel",
        href: "https://newsify-nds.de/wolfenbuettel/",
      },
    ],
  },
  {
    label: "FAQs",
    href: "https://newsify-nds.de/faqs/",
    icon: "/images/branding/icons/Icons_Newsify_FAQs.svg",
  },
  {
    label: "Kontakt",
    href: "https://newsify-nds.de/dialog/",
    icon: "/images/branding/icons/Icons_Newsify_Whatsapp.svg",
  },
];
