import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import DashboardClient from "./DashboardClient";
import axios from "axios";

export default async function DashboardPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value

  if (!token) {
    redirect("/login");
  }

  const res = await axios.get("http://localhost:4000/tasks", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true,
  });

  // token add for ssr


  const data = res.data;

  return <DashboardClient initialTasks={data.data} />;
}
