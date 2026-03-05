import { redirect } from "next/navigation";

import { demoSignIn } from "@/app/actions/auth";
import { getCurrentUserProfile } from "@/lib/auth/session";
import { companies, profiles } from "@/lib/mock-data";

export default async function LoginPage() {
  const profile = await getCurrentUserProfile();
  if (profile) {
    redirect("/tqs");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-100 p-4">
      <main className="w-full max-w-md rounded-xl border bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold">Technical Queries Sign In</h1>
        <p className="mt-2 text-sm text-zinc-600">
          MVP ships with demo users. Wire this to Supabase Auth provider in production.
        </p>
        <form action={demoSignIn} className="mt-6 grid gap-4">
          <label className="grid gap-1 text-sm">
            <span className="font-medium">User</span>
            <select name="userId" className="rounded-md border px-3 py-2" required>
              <option value="">Select a demo user</option>
              {profiles.map((item) => {
                const company = companies.find((companyRow) => companyRow.id === item.companyId);
                return (
                  <option key={item.id} value={item.id}>
                    {item.fullName} - {item.role} ({company?.name ?? "Unknown"})
                  </option>
                );
              })}
            </select>
          </label>
          <button type="submit" className="rounded-md bg-zinc-900 px-4 py-2 text-sm text-white">
            Continue
          </button>
        </form>
      </main>
    </div>
  );
}
