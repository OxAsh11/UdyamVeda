import { redirect } from "@/v2/nav/server";
import { createClient } from "@/v2/lib/supabase/server";
import { getActiveBusiness } from "@/v2/lib/businesses";
import { getQuestions } from "@/v2/lib/onboarding";
import { OnboardingFlow } from "@/v2/components/onboarding/OnboardingFlow";

type Props = { params: Promise<{ locale: string }> };

export default async function OnboardingPage({ params }: Props) {
  const { locale } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/login?next=/${locale}/onboarding`);
  }

  const [questions, business] = await Promise.all([
    getQuestions(supabase),
    getActiveBusiness(user.id),
  ]);

  if (business?.onboarding_done) {
    redirect(`/${locale}/dashboard`);
  }

  return (
    <main className="dashboard-frame min-h-screen px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <OnboardingFlow
          questions={questions}
          initialBusiness={business}
          userId={user.id}
          locale={locale}
        />
      </div>
    </main>
  );
}
