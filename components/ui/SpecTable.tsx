import React from "react";

interface SpecTableProps {
  headers: string[];
  caption?: string;
  children: React.ReactNode;
  className?: string;
}

export default function SpecTable({
  headers,
  caption,
  children,
  className = "",
}: SpecTableProps) {
  return (
    <div className={`border-t border-[rgba(244,241,234,0.22)] ${className}`}>
      {caption && (
        <div className="py-3 font-tech text-[11px] font-medium uppercase tracking-[0.16em] text-[rgba(244,241,234,0.72)]">
          {caption}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="arc-tb">
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </div>
  );
}
