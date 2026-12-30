import { Fragment } from "react";
import { Code } from "@percentsa/ui";

/** A page description: `name` parts are code names (prop or value). A name never breaks across lines; a long list of classes does, so a phone page is not wider than the screen. */
export const Desc = ({ text }: { text: string }) => (
  <>{text.split("`").map((part, i) => (i % 2 ? <Code key={i} className={part.length < 32 ? "whitespace-nowrap" : "wrap-anywhere"}>{part}</Code> : <Fragment key={i}>{part}</Fragment>))}</>
);

/** The description as plain text (meta tags). */
export const plainDesc = (text: string) => text.replaceAll("`", "");
