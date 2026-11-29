import type { ReactNode } from "react";
import Image from "next/image";
import styles from "./HomeSection.module.css";
import { LinkButton } from "../ui/LinkButton";

type HomeSectionProps = {
  id?: string;
  title: ReactNode;
  titleIcon: string;
  headingAction?: ReactNode;
  children: ReactNode;
  moreLink?: string;
  moreLinkTitle?: string;
  sponsoredContent?: string;
  headingLevel?: "h1" | "h2";
  className?: string;
};

export function HomeSection({
  id,
  title,
  titleIcon,
  headingAction,
  children,
  moreLink,
  moreLinkTitle = "Mehr anzeigen",
  sponsoredContent,
  className,
  headingLevel = "h2",
}: HomeSectionProps) {
  const Heading = headingLevel;
  return (
    <section className={`${styles.section} ${className ?? ""}`} id={id}>
      <div className={styles.heading}>
        <Image
          className={styles.titleIcon}
          src={titleIcon}
          alt=""
          width={50}
          height={50}
        />
        <Heading className={styles.title}>{title}</Heading>
        {headingAction ? (
          <div className={styles.headingAction}>{headingAction}</div>
        ) : null}
        {sponsoredContent && (
          <div
            className={styles.sponsor}
            dangerouslySetInnerHTML={{ __html: sponsoredContent }}
          />
        )}
      </div>
      <div className={styles.content}>{children}</div>
      {moreLink && (
        <div className={styles.more}>
          <LinkButton href={moreLink}>{moreLinkTitle}</LinkButton>
        </div>
      )}
    </section>
  );
}
