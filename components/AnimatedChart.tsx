"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";

const data = [
  { month: "Jan", amount: 2400 },
  { month: "Feb", amount: 3200 },
  { month: "Mar", amount: 2800 },
  { month: "Apr", amount: 3900 },
  { month: "May", amount: 3500 },
  { month: "Jun", amount: 4200 },
];

export function AnimatedLineChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
        <XAxis dataKey="month" stroke="var(--chart-label)" />
        <YAxis stroke="var(--chart-label)" />
        <Line
          type="monotone"
          dataKey="amount"
          stroke="var(--chart-primary)"
          strokeWidth={3}
          dot={{ fill: "var(--chart-primary)", r: 6 }}
          activeDot={{ r: 8 }}
          isAnimationActive={true}
          animationDuration={1500}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export const AnimatedChart = AnimatedLineChart;
