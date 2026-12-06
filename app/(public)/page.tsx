import { canonical } from "@/lib/content/public-site";
import HomeContent from "@/components/features/home";

export function generateMetadata() {
  return { alternates: canonical("/") };
}

export default function Home() {
  return <HomeContent />;
}
