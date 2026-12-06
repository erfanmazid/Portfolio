import Navbar from "@/components/features/navbar";
import InfoSection from "@/components/features/info";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="xl:flex xl:justify-center xl:items-start xl:p-6 xl:gap-7">
        <InfoSection />
        <main className="mb-24 min-w-0 w-full max-w-[900px] mx-auto xl:mx-0 xl:mb-0">{children}</main>
      </div>
    </>
  );
}
