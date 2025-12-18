"use client";

import { TrendingUp } from "lucide-react";
import {
  Line,
  LineChart,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Dot
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { HistoricalData } from "@/lib/types";
import { format } from 'date-fns';

type TrendChartProps = {
  data: HistoricalData[];
};

const chartConfig = {
  healthScore: {
    label: "Health Score",
    color: "hsl(var(--accent))",
  },
} satisfies ChartConfig;

export function TrendChart({ data }: TrendChartProps) {
  const formattedData = data.map(item => ({
    ...item,
    date: format(new Date(item.date), 'MMM d'),
  }));

  return (
    <ChartContainer config={chartConfig} className="h-full w-full">
      <ResponsiveContainer>
        <LineChart
          data={formattedData}
          margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
        >
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={(value) => value.slice(0, 3)}
            style={{
                fontSize: "12px",
                fill: "hsl(var(--muted-foreground))",
            }}
          />
          <YAxis domain={['dataMin - 10', 'dataMax + 5']} hide />
          <Tooltip
            cursor={false}
            content={<ChartTooltipContent 
                indicator="dot"
                labelFormatter={(label, payload) => {
                    if (payload && payload.length > 0) {
                        return `${payload[0].payload.date}`;
                    }
                    return label;
                }}
            />}
          />
          <Line
            dataKey="healthScore"
            type="monotone"
            stroke="var(--color-healthScore)"
            strokeWidth={2}
            dot={({ cx, cy, payload }) => {
                if (payload === formattedData[formattedData.length-1]) {
                    return <Dot key={payload.date} r={4} cx={cx} cy={cy} fill="var(--color-healthScore)" stroke="hsl(var(--background))" strokeWidth={2} />;
                }
                return null;
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
