import Image from "next/image";
import Link from "next/link";
import { BrandText } from "@/components/ui/BrandText";
import styles from "./SiteFooter.module.css";
import { FooterNotice } from "./FooterNotice";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <FooterNotice />
      <div className={styles.main}>
        <div className={styles.content}>
          <div>
            <Image
              src="/images/branding/newsify-logo.svg"
              alt="Newsify NDS"
              width={300}
              height={133}
            />

            <address className={styles.contact}>
              <a href="tel:+4953325319504">
                <Image
                  src="/images/branding/phone.svg"
                  alt="Newsify NDS"
                  width={14}
                  height={14}
                />{" "}
                05332 5319504
              </a>

              <a href="https://wa.me/4915568170923">
                <Image
                  src="/images/branding/wa.svg"
                  alt="Newsify NDS"
                  width={14}
                  height={14}
                />{" "}
                01556 8170923
              </a>

              <a href="mailto:info@newsify-nds.de">
                <Image
                  src="/images/branding/envelope.svg"
                  alt="Newsify NDS"
                  width={14}
                  height={14}
                />{" "}
                info@newsify-nds.de
              </a>
            </address>
          </div>
          <nav className={styles.socials} aria-label="Social Media">
            <a
              href="https://www.facebook.com/newsifynds/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Newsify NDS auf Facebook"
            >
              <Image
                src="/images/branding/icons/Facebook-1.svg"
                alt=""
                width={45}
                height={45}
              />
            </a>

            <a
              href="https://www.instagram.com/newsify.nds"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Newsify NDS auf Instagram"
            >
              <Image
                src="/images/branding/icons/Instagram-1.svg"
                alt=""
                width={45}
                height={45}
              />
            </a>

            <a
              href="https://www.youtube.com/@Newsifynds"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Newsify NDS auf YouTube"
            >
              <Image
                src="/images/branding/icons/youtube-color-svgrepo-com.svg"
                alt=""
                width={45}
                height={45}
              />
            </a>
          </nav>

          <Link href="https://newsify-nds.de/faqs" aria-label="Link zu den Newsify NDS FAQs">
            <Image
              src="/images/branding/icons/Icons_Newsify_FAQs.svg"
              alt=""
              width={70}
              height={70}
            />
          </Link>
        </div>
      </div>

      <div className={styles.legal}>
        <div className={styles.leaglerow}>
          <nav aria-label="Rechtliche Informationen">
            <Link href="https://newsify-nds.de/newsifynds-team"><BrandText text="NewsifyNDS-Team" /></Link>
            <Link href="https://newsify-nds.de/impressum">Impressum</Link>
            <Link href="https://newsify-nds.de/datenschutz">Datenschutz</Link>
            <Link href="/barrierefreiheit">Barrierefreiheit</Link>
            <Link href="https://newsify-nds.de/agb">AGB</Link>
          </nav>

          <p>
            Alle mit „~“ gekennzeichneten Zahlen stellen Schätzwerte dar, die
            auf internen Zugriffsdaten und Reichweitenanalysen basieren.
          </p>
        </div>
        <div className={styles.seo}>
          <Image
            src="/images/branding/ticket.proexakt.png"
            alt="SEO Zertifikat"
            width={400}
            height={400}
          />
        </div>
      </div>
    </footer>
  );
}
