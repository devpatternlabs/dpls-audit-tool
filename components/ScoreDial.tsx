"use client";

import React from "react";

interface ScoreDialProps {
  score: number;
  label: string;
  grade: string;
  theme: "danger" | "success";
  size?: number;
}

export default function ScoreDial({ score, label, grade, theme, size = 140 }: ScoreDialProps) {
  const strokeWidth = 10;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const isSuccess = theme === "success";
  const strokeColor = isSuccess ? "#059669" : "#e11d48";
  const glowColor = isSuccess ? "rgba(5, 150, 105, 0.2)" : "rgba(225, 29, 72, 0.2)";
  const textColor = isSuccess ? "text-emerald-700" : "text-rose-600";
  const badgeBg = isSuccess
    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
    : "bg-rose-50 border-rose-200 text-rose-800";

  return (
    <div className="flex flex-col items-center text-center space-y-2.5">
      <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-bold">
        {label}
      </span>

      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress Arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            style={{
              transition: "stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)",
              filter: `drop-shadow(0 2px 6px ${glowColor})`,
            }}
          />
        </svg>

        {/* Center Score & Grade */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-4xl font-black ${textColor} tracking-tight leading-none`}>
            {score}
          </span>
          <span className="text-[10px] text-slate-400 font-mono mt-0.5 font-bold">/ 100</span>
        </div>
      </div>

      <div
        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border text-[11px] font-mono font-bold shadow-xs ${badgeBg}`}
      >
        <span>Grade: {grade}</span>
      </div>
    </div>
  );
}
