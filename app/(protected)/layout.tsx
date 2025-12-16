import { headers } from "next/headers";
import Sidebar from "./Sidebar";

type Role = "Admin" | "Manager" | "Viewer";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const h = await headers();
  const roleHeader = h.get("x-user-role");

  const role: Role =
    roleHeader === "Admin" ||
    roleHeader === "Manager" ||
    roleHeader === "Viewer"
      ? roleHeader
      : "Viewer";

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h2>My Secure App</h2>
        <span>Welcome, {role}</span>
      </header>

      <div style={styles.body}>
        <Sidebar role={role} />
        <main style={styles.content}>{children}</main>
      </div>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
  },

  header: {
    height: "60px",
    backgroundColor: "#007bff",
    color: "#fff",
    padding: "0 20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },

  body: {
    display: "flex", 
    flex: 1,
  },

  content: {
    flex: 1,
    padding: "20px",
    backgroundColor: "#f8f9fa",
  },
};