import styles from "./LinkButton.module.css";
import type { ReactNode } from "react";
import Link from "next/link";

type LinkButtonProps = {
  href: string;
  children: ReactNode;
};

export function LinkButton({
    href,
    children,
  }: LinkButtonProps) {
    return (
      <Link href={href} className={styles.linkButton}>
        {children}
      </Link>
    );
  }