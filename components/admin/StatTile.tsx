"use client";
import Card from "./Card";

export default function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card>
      <div className="ad-stat">
        <span className="ad-meta">{label}</span>
        <span className="ad-stat__value">{value}</span>
        {hint ? <span className="ad-meta">{hint}</span> : null}
      </div>
    </Card>
  );
}
