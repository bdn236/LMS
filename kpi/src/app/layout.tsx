import type { Metadata } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";
import "./kpi.css";
import { Provider } from "../store";
import { AppShell } from "../ui";

export const metadata: Metadata = {
  title: "KPI — Applied Learning Workspace",
  applicationName: "KPI",
  description:
    "Focused courses, interactive workbooks, visual breakdowns, and verified assessments built for teams.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta
          name="color-scheme"
          content="light dark"
          suppressHydrationWarning
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{var s=localStorage.getItem("kpi-color-scheme");if(s==="light"||s==="dark")document.querySelector(\'meta[name="color-scheme"]\').content=s;}catch{}',
          }}
        />
      </head>
      <body>
        <Provider>
          <a className="skip-link visually-hidden" href="#main-heading">
            Skip to main content
          </a>
          <AppShell>{children}</AppShell>
        </Provider>
      </body>
    </html>
  );
}
