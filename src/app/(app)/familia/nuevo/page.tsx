import type { Metadata } from "next";
import { MemberForm } from "../member-form";

export const metadata: Metadata = { title: "Agregar integrante" };

export default function NewMemberPage() {
  return <MemberForm />;
}
