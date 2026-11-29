import { Fragment } from "react";

export function BrandText({ text }: { text: string }) {
  return text.split(/(\bNewsify(?:NDS)?\b)/).map((part, index) => {
    if (part !== "Newsify" && part !== "NewsifyNDS") return part;

    return (
      <Fragment key={index}>
        <span lang="en">Newsify</span>
        {part === "NewsifyNDS" && <span lang="de">NDS</span>}
      </Fragment>
    );
  });
}
