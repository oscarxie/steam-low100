import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts'
export default function Chart({ records }: { records: { date: string; value: number }[] }) {
  return (
    <div className="chart">
      <ResponsiveContainer width="100%" height={164} minWidth={0}>
        <LineChart data={records} margin={{ left: 0, right: 24, top: 14, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#31343c" />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            minTickGap={25}
            interval="preserveStartEnd"
            stroke="#9b9da7"
            fontSize={11}
          />
          <YAxis
            width={49}
            tickCount={4}
            axisLine={false}
            tickLine={false}
            tickFormatter={(n) => '¥' + n}
            stroke="#9b9da7"
            fontSize={11}
          />
          <Tooltip
            contentStyle={{ background: '#121416', border: '1px solid #454745', borderRadius: 8 }}
            formatter={(v) => ['¥' + v, '国区价']}
          />
          <Line
            dataKey="value"
            stroke="#bdff36"
            strokeWidth={2}
            dot={{ r: 3, fill: '#bdff36' }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
