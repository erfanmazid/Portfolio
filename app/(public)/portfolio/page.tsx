import { canonical } from "@/lib/content/public-site";
import PortfolioPageContent from "@/components/features/portfolio";

export function generateMetadata() {
  return { title: "نمونه‌کارها", alternates: canonical("/portfolio/") };
}

function PortfolioPage() {
  return (
    <>
      <PortfolioPageContent />
    </>
  );
}

export default PortfolioPage;
