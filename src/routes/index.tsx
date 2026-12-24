import { createFileRoute } from "@tanstack/react-router";

import KuralApp from "@/components/KuralApp";

const title = "Kural Kavasam UAE — Voice Cyber-Safety Assistant";
const description =
  "Voice-first cyber-safety assistant for the United Arab Emirates helping residents detect suspicious calls, messages, payment requests, and scams.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: KuralApp,
});
