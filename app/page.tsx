import { DemoControls } from "@/components/DemoControls";
import { Hero } from "@/components/Hero";

export default function Home() {
  return (
    <main className="clinical-grid min-h-screen px-4 py-5 text-navy-950 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5">
        <Hero />
        <DemoControls />
      </div>
    </main>
  );
}
