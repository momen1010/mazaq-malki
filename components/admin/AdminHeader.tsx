"use client";
import Button from "./Button";

export default function AdminHeader({ title, subtitle, onSignOut }: { title: string; subtitle: string; onSignOut?: () => void }) {
  return (
    <header className="ad-head" style={{ marginBottom: "12px" }}>
      <div>
        <h1 className="ad-h1">{title}</h1>
        <p className="ad-small" style={{ margin: 0 }}>{subtitle}</p>
      </div>
      {onSignOut ? <Button variant="ghost" size="sm" onClick={onSignOut}>خروج</Button> : null}
    </header>
  );
}
