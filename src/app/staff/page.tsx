
import { redirect } from "next/navigation";

export default function StaffDashboardPage() {
  // The primary task for staff is managing orders, so we redirect there.
  redirect('/staff/orders');
}
