import { useEffect, useState } from 'react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import axios from 'axios';
import "./bigChartBox.scss";
import { Typography } from '@mui/material';

interface StatDto {
  catDesc: string;
  mon: number; 
  cnt: number;
}

const BigChartBoxReturn = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchExhibitStats = async () => {
      try {
        
        const token=localStorage.getItem('token')
        const response :any = await axios.get('http://localhost:9191/adminuser/exhibitChild/getStatReturnStatExhibit',{
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      
            }); 
        const stats: StatDto[] = response.data.data; 
        const transformedData: any[] = Array.from({ length: 12 }, (_, index) => ({
          name: new Date(0, index).toLocaleString('default', { month: 'short' }),
          Money: 0,
          'Wild Animal': 0,
          Drug: 0,
          Other: 0,
          Vehicle: 0,
          Weapon: 0,
          
        }));

       
        stats.forEach(stat => {
          const monthIndex = stat.mon - 1;
          transformedData[monthIndex][stat.catDesc] = stat.cnt; 
        });

        setData(transformedData);
      } catch (err) {
        setError('Failed to fetch return exihibits');
        console.error('Error fetching return exihibits:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchExhibitStats();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  return (
    <div className="bigChartBox">      
       <Typography variant='body1' fontWeight={600}>Exhibit Return in Area Chart</Typography>
      <div className="chart">
        <ResponsiveContainer   width="100%" height="100%">
          <AreaChart
            data={data}            
          >
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Area type="monotone" dataKey="Money" stackId="1" stroke="#00C49F" fill="#00C49F" />
            <Area type="monotone" dataKey="Wild Animal" stackId="1" stroke="#FF6666" fill="#FF6666" />
            <Area type="monotone" dataKey="Drug" stackId="1" stroke="#0088FE" fill="#0088FE" />
            <Area type="monotone" dataKey="Vehicle" stackId="1" stroke="#FF8042" fill="#FF8042" />
            <Area type="monotone" dataKey="Weapon" stackId="1" stroke="#FFBB28" fill="#FFBB28" />
            <Area type="monotone" dataKey="Other" stackId="1" stroke="#A28EFF" fill="#A28EFF" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default BigChartBoxReturn;