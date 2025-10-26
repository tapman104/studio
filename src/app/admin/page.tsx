import { redirect } from "next/navigation";

// Admin dashboard overview can be built out here.
// For now, redirecting to the primary admin task: managing services.
export default function AdminDashboardPage() {
  redirect('/admin/services');
}
