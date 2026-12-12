import { redirect } from "next/navigation";

/** "Status" in the menu opens Charts. */
export default function StatusPage() {
  redirect("/status/charts");
}
