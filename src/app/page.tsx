import { Hero } from "./_components/Hero";
import { Work } from "./_components/Work";
import { Outro } from "./_components/Outro";

export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <Work />
      </main>
      <Outro />
    </>
  );
}
