import { useEffect, useRef } from "react";
import { init, use, type ECharts } from "echarts/core";
import { BarChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import { money } from "./retail";
use([BarChart, GridComponent, TooltipComponent, CanvasRenderer]);
export default function Chart({
  series,
}: {
  series: { name: string; total: number }[];
}) {
  const host = useRef<HTMLDivElement>(null),
    chart = useRef<ECharts | null>(null);
  useEffect(() => {
    const instance = init(host.current!);
    chart.current = instance;
    const observer = new ResizeObserver(() => instance.resize());
    observer.observe(host.current!);
    return () => {
      observer.disconnect();
      instance.dispose();
    };
  }, []);
  useEffect(() => {
    chart.current?.setOption({
      animation: !matchMedia("(prefers-reduced-motion: reduce)").matches,
      tooltip: { trigger: "axis", confine: true, valueFormatter: money },
      grid: { left: 6, right: 6, bottom: 28, top: 12 },
      xAxis: {
        type: "category",
        data: series.map((r) => r.name),
        axisLabel: { color: "#364632", interval: 0 },
      },
      yAxis: { type: "value", axisLabel: { show: false } },
      series: [
        {
          type: "bar",
          data: series.map((r) => r.total),
          itemStyle: { color: "#708766", borderRadius: [5, 5, 0, 0] },
        },
      ],
    });
  }, [series]);
  return (
    <div
      className="graph"
      ref={host}
      role="img"
      aria-label={series.map((r) => r.name + " " + money(r.total)).join(", ")}
    />
  );
}
