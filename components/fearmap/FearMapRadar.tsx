"use client";

import { useEffect, useRef } from "react";
import * as d3 from "d3";
import type { DbFearMap } from "@/lib/types";
import { BUG_CATEGORIES } from "@/lib/fear-map";

interface Props {
  data: DbFearMap[];
  width?: number;
  height?: number;
}

const LABEL_MAP: Record<string, string> = {
  logic_error:  "Logic",
  off_by_one:   "Off-By-One",
  state_bug:    "State",
  flow_bug:     "Flow",
  type_bug:     "Type",
  async_bug:    "Async",
  null_bug:     "Null",
  boundary_bug: "Boundary",
};

export default function FearMapRadar({ data, width = 420, height = 420 }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(cx, cy) - 60;
    const levels = 5;
    const total = BUG_CATEGORIES.length;
    const angleSlice = (Math.PI * 2) / total;

    const g = svg.append("g").attr("transform", `translate(${cx},${cy})`);

    // ─── Concentric rings ───
    for (let i = 1; i <= levels; i++) {
      const r = (radius / levels) * i;
      g.append("circle")
        .attr("r", r)
        .attr("fill", "none")
        .attr("stroke", "rgba(74, 96, 128, 0.25)")
        .attr("stroke-width", 1);

      if (i === levels) {
        g.append("circle")
          .attr("r", r)
          .attr("fill", "none")
          .attr("stroke", "rgba(74, 158, 255, 0.15)")
          .attr("stroke-width", 1.5);
      }
    }

    // ─── Axes ───
    BUG_CATEGORIES.forEach((_, i) => {
      const angle = angleSlice * i - Math.PI / 2;
      g.append("line")
        .attr("x1", 0).attr("y1", 0)
        .attr("x2", Math.cos(angle) * radius)
        .attr("y2", Math.sin(angle) * radius)
        .attr("stroke", "rgba(74, 96, 128, 0.3)")
        .attr("stroke-width", 1);
    });

    // ─── Labels ───
    BUG_CATEGORIES.forEach((cat, i) => {
      const angle = angleSlice * i - Math.PI / 2;
      const labelR = radius + 26;
      const lx = Math.cos(angle) * labelR;
      const ly = Math.sin(angle) * labelR;

      g.append("text")
        .attr("x", lx)
        .attr("y", ly)
        .attr("dy", "0.35em")
        .attr("text-anchor", "middle")
        .attr("font-size", "11px")
        .attr("font-family", "'Space Grotesk', sans-serif")
        .attr("fill", "rgba(74, 96, 128, 0.9)")
        .text(LABEL_MAP[cat] ?? cat);
    });

    // ─── Fear polygon (red) ───
    const fearPoints = BUG_CATEGORIES.map((cat, i) => {
      const item = data.find((d) => d.bug_type === cat);
      const v = (item?.fear_score ?? 50) / 100;
      const angle = angleSlice * i - Math.PI / 2;
      return [Math.cos(angle) * radius * v, Math.sin(angle) * radius * v] as [number, number];
    });

    const fearPath = d3.line<[number, number]>()(fearPoints.concat([fearPoints[0]]));
    g.append("path")
      .attr("d", fearPath ?? "")
      .attr("fill", "rgba(255, 100, 100, 0.12)")
      .attr("stroke", "rgba(255, 100, 100, 0.5)")
      .attr("stroke-width", 1.5);

    // ─── Confidence polygon (green) ───
    const confPoints = BUG_CATEGORIES.map((cat, i) => {
      const item = data.find((d) => d.bug_type === cat);
      const v = (item?.confidence_score ?? 50) / 100;
      const angle = angleSlice * i - Math.PI / 2;
      return [Math.cos(angle) * radius * v, Math.sin(angle) * radius * v] as [number, number];
    });

    const confPath = d3.line<[number, number]>()(confPoints.concat([confPoints[0]]));
    g.append("path")
      .attr("d", confPath ?? "")
      .attr("fill", "rgba(74, 255, 154, 0.1)")
      .attr("stroke", "rgba(74, 255, 154, 0.5)")
      .attr("stroke-width", 1.5);

    // ─── Dots with tooltips ───
    const tooltip = d3.select("body")
      .append("div")
      .attr("class", "dm-radar-tooltip")
      .style("position", "fixed")
      .style("display", "none")
      .style("padding", "8px 12px")
      .style("background", "#0d1525")
      .style("border", "1px solid #1e2d45")
      .style("border-radius", "8px")
      .style("font-size", "12px")
      .style("font-family", "'Space Grotesk', sans-serif")
      .style("color", "#e8edf8")
      .style("pointer-events", "none")
      .style("z-index", "9999");

    BUG_CATEGORIES.forEach((cat, i) => {
      const item = data.find((d) => d.bug_type === cat);
      const conf = item?.confidence_score ?? 50;
      const fear = item?.fear_score ?? 50;
      const avoidance = item?.avoidance_count ?? 0;

      const angle = angleSlice * i - Math.PI / 2;
      const confV = conf / 100;
      const cx2 = Math.cos(angle) * radius * confV;
      const cy2 = Math.sin(angle) * radius * confV;

      const color = conf >= 70 ? "#4aff9a" : conf >= 40 ? "#4a9eff" : "#ff6464";

      g.append("circle")
        .attr("cx", cx2)
        .attr("cy", cy2)
        .attr("r", 5)
        .attr("fill", color)
        .attr("stroke", "#060810")
        .attr("stroke-width", 2)
        .style("cursor", "pointer")
        .on("mouseover", (event) => {
          tooltip
            .style("display", "block")
            .style("left", `${event.clientX + 12}px`)
            .style("top", `${event.clientY - 8}px`)
            .html(
              `<strong>${LABEL_MAP[cat]}</strong><br/>
               Confidence: <span style="color:#4aff9a">${conf}%</span><br/>
               Fear: <span style="color:#ff6464">${fear}%</span><br/>
               Avoided: ${avoidance}×`
            );
        })
        .on("mouseout", () => tooltip.style("display", "none"));
    });

    return () => {
      tooltip.remove();
    };
  }, [data, width, height]);

  return (
    <div className="flex items-center justify-center">
      <svg
        ref={svgRef}
        width={width}
        height={height}
        style={{ overflow: "visible" }}
      />
    </div>
  );
}
