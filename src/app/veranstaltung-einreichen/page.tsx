import { SiteFooter } from "@/components/footer/SiteFooter";
import { SiteHeader } from "@/components/header/SiteHeader";
import { getFormCategories } from "@/lib/eventsApi";
import { getPortal } from "@/lib/getPortal";
import type { CategoryFilter } from "@/types/events";
import { EventSubmissionLoader } from "./EventSubmissionLoader";
import styles from "./EventSubmissionForm.module.css";

export const metadata = {
  title: "Veranstaltung einreichen",
};

function categoryOptions(
  categories: CategoryFilter[],
  parent = ""
): { id: number; name: string }[] {
  return categories.flatMap((category) => {
    const name = parent ? `${parent} › ${category.name}` : category.name;

    return [
      { id: category.id, name },
      ...categoryOptions(category.children, name),
    ];
  });
}

export default async function EventSubmissionPage() {
  const categories = await getFormCategories();

  const categoryGroups = categories.map((category) => ({
    id: category.id,
    name: category.name,
    options: category.children.length
      ? categoryOptions(category.children)
      : [{ id: category.id, name: category.name }],
  }));
  return (
    <>
      <SiteHeader />

      <main id="main-content" className={styles.page} tabIndex={-1}>
        <h1 className={styles.visuallyHidden}>
          Dein Event. Unsere Region. Deine Bühne.
        </h1>

        <noscript>
          Bitte aktiviere JavaScript, um das Formular zu laden.
        </noscript>

        <EventSubmissionLoader categoryGroups={categoryGroups} />
      </main>

      <SiteFooter />
    </>
  );
}
