"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type RatingDistributionProps = { ratings: readonly { overall: number }[] };

export function RatingDistribution({ ratings }: RatingDistributionProps) {
  const data = [1, 2, 3, 4, 5].map((score) => ({ score: `${score} star`, count: ratings.filter((rating) => rating.overall === score).length }));
  return <div className="rating-distribution" role="img" aria-label={`Distribution of ${ratings.length} published community ratings, from one to five stars`}>
    <ResponsiveContainer width="100%" height={176}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
        <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" vertical={false} />
        <XAxis dataKey="score" tick={{ fill: "var(--text-secondary)", fontSize: 11 }} axisLine={{ stroke: "var(--border-strong)" }} tickLine={false} />
        <YAxis allowDecimals={false} tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={{ background: "var(--surface-3)", border: "1px solid var(--border-strong)", borderRadius: 8, color: "var(--text)" }} labelStyle={{ color: "var(--text-secondary)" }} />
        <Bar dataKey="count" name="Published ratings" fill="var(--accent-strong)" radius={[4, 4, 0, 0]} maxBarSize={34} />
      </BarChart>
    </ResponsiveContainer>
  </div>;
}
