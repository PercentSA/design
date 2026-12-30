import { Link, useParams } from "react-router";
import { Badge, dirOf, Display, formatDate, Heading, Label, Stack, Text, type Lang, type Localized } from "@percentsa/ui";
import type { Route } from "./+types/changelog";
import { LINK, RELEASES, type ChangeKind, type ReleaseText } from "~/docs/changelog";
import { COPY } from "~/docs/copy";
import { Desc } from "~/docs/desc";

export const meta: Route.MetaFunction = ({ params }) => {
  const lang = params.lang === "ar" ? "ar" : "en";
  return [{ title: `${COPY.changelog[lang]} · ${COPY.title[lang]}` }, { name: "description", content: COPY.changelogLead[lang] }];
};

const KIND: Record<ChangeKind, { label: Localized; variant: "solid" | "subtle" | "outline" }> = {
  new: { label: { en: "New", ar: "جديد" }, variant: "subtle" },
  better: { label: { en: "Better", ar: "أفضل" }, variant: "subtle" },
  fixed: { label: { en: "Fixed", ar: "إصلاح" }, variant: "outline" },
  action: { label: { en: "Action needed", ar: "يلزمك إجراء" }, variant: "solid" },
};
const LATEST: Localized = { en: "Latest", ar: "الأحدث" };
const UNRELEASED: Localized = { en: "Not released yet", ar: "لم يصدر بعد" };

/** Entry text; `[Name](slug)` becomes a link to the component page. `code`: names in backticks render as code. */
function ChangeText({ text, lang, code }: { text: string; lang: Lang; code: boolean }) {
  // split with the two capture groups gives: text, name, slug, text, name, slug, …, text
  const parts = text.split(LINK);
  return parts.map((s, i) =>
    i % 3 === 1 ? (
      <Link key={i} to={`/${lang}/components/${parts[i + 1]}`} viewTransition className="font-medium text-fg underline decoration-line-strong underline-offset-4 hover:decoration-fg">
        {s}
      </Link>
    ) : i % 3 === 2 ? null : code ? (
      <Desc key={i} text={s} />
    ) : (
      s
    ),
  );
}

/** Every version, newest first, in plain words. An entry with one text is English on both language pages. */
export default function Changelog() {
  const lang = useParams().lang as Lang;
  const latest = RELEASES.find((r) => r.date)?.version;
  return (
    <Stack gap={12} className="max-w-3xl">
      <Stack gap={4}>
        <Label>@percentsa</Label>
        <Display as="h1" size="md">
          {COPY.changelog[lang]}
        </Display>
        <Text size="lg" tone="muted">
          {COPY.changelogLead[lang]}
        </Text>
      </Stack>
      <div className="grid gap-12">
        {RELEASES.map((r) => {
          // An English-only release reads in English, left to right, also on the Arabic page.
          const both = typeof r.summary !== "string";
          const l: Lang = both ? lang : "en";
          const say = (t: ReleaseText) => (typeof t === "string" ? t : t[l]);
          return (
            <section key={r.version} lang={l} dir={dirOf(l)} id={`v${r.version}`} aria-labelledby={`v${r.version}-title`} className="grid gap-4 border-t border-line pt-8">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <Heading level={2} id={`v${r.version}-title`}>
                  {r.version}
                </Heading>
                {r.version === latest && <Badge variant="solid">{LATEST[l]}</Badge>}
                {r.date ? (
                  <time dateTime={r.date} className="text-sm text-fg-3">
                    {formatDate(new Date(`${r.date}T12:00:00+03:00`))}
                  </time>
                ) : (
                  <Badge variant="outline">{UNRELEASED[l]}</Badge>
                )}
              </div>
              <Text tone="muted">{say(r.summary)}</Text>
              <ul className="grid gap-4">
                {r.changes.map((ch, i) => (
                  <li key={i} className="grid gap-1.5 sm:grid-cols-[8rem_1fr] sm:items-start sm:gap-4">
                    <span>
                      <Badge variant={KIND[ch.kind].variant}>{KIND[ch.kind].label[l]}</Badge>
                    </span>
                    <span className="min-w-0 text-fg-2">
                      <ChangeText text={say(ch.text)} lang={lang} code={both} />
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </Stack>
  );
}
