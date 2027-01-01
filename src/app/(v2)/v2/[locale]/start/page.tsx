import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { StartQuiz } from "@/v2/components/start/start-quiz";

export const metadata: Metadata = { title: "Find schemes", description: "Answer three questions to find matched government schemes." };

export default async function StartPage() {
  await getTranslations("start");
  return <StartQuiz />;
}
