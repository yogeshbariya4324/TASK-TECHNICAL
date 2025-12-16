"use client";

import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";

type Role = "Admin" | "Manager" | "Viewer";

export default function Sidebar({ role }: { role: Role }) {
  return (
    <aside style={styles.sidebar}>
      <nav style={styles.nav}>
        <Link href="/dashboard">Dashboard</Link>

        {(role === "Admin" || role === "Manager") && (
          <Link href="/data-tables">Advanced Data Table</Link>
        )}

        {role === "Admin" && <Link href="/file-upload">File Upload</Link>}
      </nav>

      <LogoutButton />
    </aside>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  sidebar: {
    width: "240px",
    backgroundColor: "#ffffff",
    borderRight: "1px solid #ddd",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },

  nav: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
};
