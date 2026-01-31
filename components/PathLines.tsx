
import React from 'react';
import { Point } from '../types';
import { CELL_SIZE } from '../constants';

interface PathLinesProps {
  path: Point[];
  color: string;
  isHint?: boolean;
}

const PathLines: React.FC<PathLinesProps> = ({ path, color, isHint }) => {
  if (path.length < 2) return null;

  const pointsString = path
    .map((p) => `${p.x * CELL_SIZE + CELL_SIZE / 2},${p.y * CELL_SIZE + CELL_SIZE / 2}`)
    .join(' ');

  return (
    <svg
      className="absolute top-0 left-0 pointer-events-none"
      style={{
        width: '100%',
        height: '100%',
      }}
    >
      <polyline
        points={pointsString}
        fill="none"
        stroke={color}
        strokeWidth={isHint ? "4" : "3"}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity={isHint ? "0.6" : "1"}
        strokeDasharray={isHint ? "8,8" : "none"}
      />
    </svg>
  );
};

export default PathLines;
