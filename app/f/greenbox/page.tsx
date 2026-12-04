import type { Metadata } from "next";
import { GreenboxForm } from "./GreenboxForm";

export const metadata: Metadata = {
  title: "Levantamiento Green Box",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <GreenboxForm />;
}
