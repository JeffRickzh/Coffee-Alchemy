import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { FlavorProfile } from '../types';
import { COLORS } from '../constants';

interface FlavorRadarProps {
  data: FlavorProfile;
}

export const FlavorRadar: React.FC<FlavorRadarProps> = ({ data }) => {
  const chartData = [
    { subject: '苦度', A: data.bitterness, fullMark: 100 },
    { subject: '甜度', A: data.sweetness, fullMark: 100 },
    { subject: '醇厚', A: data.body, fullMark: 100 },
    { subject: '酸度', A: data.acidity, fullMark: 100 },
  ];

  return (
    <div className="w-full h-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
          <PolarGrid stroke="#3B2621" strokeOpacity={0.2} />
          <PolarAngleAxis 
            dataKey="subject" 
            tick={{ fill: '#3B2621', fontSize: 12, fontFamily: '"Noto Serif SC", serif', fontWeight: 'bold' }} 
          />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
          <Radar
            name="Flavor"
            dataKey="A"
            stroke={COLORS.CREMA_GOLD}
            strokeWidth={2}
            fill={COLORS.CREMA_GOLD}
            fillOpacity={0.3}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};