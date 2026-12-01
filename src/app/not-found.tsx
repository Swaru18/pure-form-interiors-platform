import { Mark } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="relative grid min-h-svh content-center overflow-hidden bg-deep text-cream">
      <Mark className="absolute -right-[6vw] bottom-0 h-[80svh] w-auto text-oxblood" />
      <div className="wrap relative">
        <h1 className="t-page max-w-4xl">There is no room here.</h1>
        <p className="t-sub mt-6 max-w-md">The page may have moved, or you may not have access to it.</p>
        <ButtonLink href="/" tone="light" className="mt-8">Back to the entrance</ButtonLink>
      </div>
    </main>
  );
}
