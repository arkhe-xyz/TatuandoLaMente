import { LandingExperience } from "@/components/landing/LandingExperience";
import { getPublicLandingConfig } from "@/lib/db/configRepo";
import { getAllowedValuationDateRange } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const config = await getPublicLandingConfig();
  const { minDate, maxDate } = getAllowedValuationDateRange();

  return (
    <LandingExperience
      config={config}
      minDate={minDate}
      maxDate={maxDate}
    />
  );
}
