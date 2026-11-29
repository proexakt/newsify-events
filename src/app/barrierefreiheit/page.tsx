import type { Metadata } from "next";
import { SiteFooter } from "@/components/footer/SiteFooter";
import { SiteHeader } from "@/components/header/SiteHeader";
import { BrandText } from "@/components/ui/BrandText";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Informationen zur Barrierefreiheit",
};

export default function AccessibilityPage() {
  return (
    <>
      <SiteHeader />

      <main id="main-content" className={styles.main} tabIndex={-1}>
        <h1>Informationen zur Barrierefreiheit</h1>

        <section aria-labelledby="anbieter">
          <h2 id="anbieter">Anbieter und Geltungsbereich</h2>
          <p>
            Die ProExakt Digital UG (haftungsbeschränkt) betreibt den{" "}
            <BrandText text="NewsifyNDS" />-Veranstaltungskalender. Diese
            Informationen gelten für das Hauptportal und die vier Regionalportale.
          </p>
          <ul>
            <li>events.newsify-nds.de</li>
            <li>veranstaltungen-braunschweig.de</li>
            <li>veranstaltungen-wolfenbuettel.de</li>
            <li>veranstaltungen-helmstedt.de</li>
            <li>veranstaltung-wolfsburg.de</li>
          </ul>
          <address>
            ProExakt Digital UG (haftungsbeschränkt)<br />
            Bahnhofstraße 17a<br />
            38170 Schöppenstedt<br />
            Deutschland<br />
            Telefon <a href="tel:+4953325319509">05332 5319509</a><br />
            E-Mail <a href="mailto:info@newsify-nds.de">info@newsify-nds.de</a>
          </address>
        </section>

        <section aria-labelledby="nutzung">
          <h2 id="nutzung">So nutzen Sie den Veranstaltungskalender</h2>
          <p>
            Sie können Veranstaltungen suchen, nach Datum und Kategorie filtern
            und zwischen Raster- und Kalenderansicht wechseln. Das Hauptportal
            bietet einen Regionsfilter. Die Regionalportale zeigen Veranstaltungen
            aus der jeweiligen Region. Auf der Detailseite finden Sie die
            verfügbaren Angaben zu Datum, Uhrzeit, Ort und Inhalt.
          </p>
          <p>
            Über das Formular „Veranstaltung einreichen“ können Sie kostenlos
            einen Termin zur Veröffentlichung vorschlagen. Die Redaktion prüft
            den Vorschlag vor der Freigabe. Der Kalender bietet selbst keinen
            Ticketverkauf und keine Platzreservierung. Bei verlinkten externen
            Angeboten gelten die Informationen des jeweiligen Anbieters.
          </p>
        </section>

        <section aria-labelledby="zugang">
          <h2 id="zugang">Wie das Angebot zugänglich gestaltet ist</h2>
          <ul>
            <li>
              <strong>Wahrnehmbar.</strong> Überschriften und wesentliche
              Veranstaltungsangaben stehen als Text zur Verfügung. Im mobilen
              Kalender sind Tage mit Veranstaltungen zusätzlich durch Fettschrift
              gekennzeichnet.
            </li>
            <li>
              <strong>Bedienbar.</strong> Ein Sprunglink führt zum Hauptinhalt.
              Wichtige Bedienelemente sind per Tastatur erreichbar und zeigen
              einen sichtbaren Fokus. In den geprüften Filter- und Tagesdialogen
              führt Escape zurück zum auslösenden Bedienelement. Bilder lassen
              sich über einen Dateidialog auswählen.
            </li>
            <li>
              <strong>Verständlich.</strong> Formularfelder haben Beschriftungen
              und bei Bedarf Hilfetexte. Fehler werden als Text ausgegeben. Die
              Bestätigung nach der Einreichung erläutert die redaktionelle Prüfung.
            </li>
            <li>
              <strong>Mit assistiven Technologien nutzbar.</strong> Die Seiten
              verwenden strukturierte Überschriften, benannte Bedienelemente
              und native Formularfelder. Statusbereiche können Screenreader
              über Suchergebnisse der Ortssuche und Formularfehler informieren.
            </li>
          </ul>
        </section>

        <section aria-labelledby="pruefung">
          <h2 id="pruefung">Stand der Prüfung</h2>
          <p>
            Die Angaben beruhen auf einer internen Prüfung in Microsoft Edge.
            Geprüft wurden wichtige Tastaturabläufe, die Ergebnisansicht bei
            200 Prozent Browserzoom sowie ausgewählte Ansichten und Formularfelder
            bei einer Breite von 320 CSS-Pixeln. Hauptüberschrift und Sprunglink
            wurden mit der Windows-Sprachausgabe geprüft.
          </p>
          <p>
            Die tatsächliche Sprachausgabe dynamischer Meldungen bei der
            Ortssuche und der Einreichung ist noch offen. Eine vollständige
            Bewertung nach den einschlägigen Barrierefreiheitsanforderungen
            steht aus.
          </p>
          <p>Stand dieser Informationen <time dateTime="2026-11-29">29. November 2026</time></p>
        </section>

        <section aria-labelledby="kontakt">
          <h2 id="kontakt">Barrieren melden und Unterstützung erhalten</h2>
          <p>
            Wenn Sie auf eine Barriere stoßen oder Veranstaltungsinformationen
            in einer für Sie zugänglichen Form benötigen, schreiben Sie uns an{" "}
            <a href="mailto:info@newsify-nds.de">info@newsify-nds.de</a>.
            Nennen Sie nach Möglichkeit die betroffene Seite und beschreiben
            Sie, was Sie dort tun wollten. Wir prüfen Ihren Hinweis und
            melden uns bei Ihnen.
          </p>
        </section>

        <section aria-labelledby="marktueberwachung">
          <h2 id="marktueberwachung">Marktüberwachungsstelle</h2>
          <p>
            Für Beschwerden im Anwendungsbereich des
            Barrierefreiheitsstärkungsgesetzes können Sie sich an folgende
            Stelle wenden.
          </p>
          <address>
            Marktüberwachungsstelle der Länder für die Barrierefreiheit von
            Produkten und Dienstleistungen – Anstalt öffentlichen Rechts (MLBF AöR)<br />
            Carl-Miller-Straße 6<br />
            39112 Magdeburg<br />
            Telefon <a href="tel:+4939128923023">+49 391 289 230 23</a><br />
            E-Mail <a href="mailto:kontakt@mlbf-barrierefrei.de">kontakt@mlbf-barrierefrei.de</a><br />
            <a href="https://mlbf-barrierefrei.de/index.php?FID=4290.16.1&amp;La=1&amp;ffmod=frm&amp;object=frm%2C4290.16.1">
              Kontakt zur Marktüberwachungsstelle
            </a>
          </address>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
