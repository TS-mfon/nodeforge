"use client";

export function EarningsChart() {
  // Placeholder chart - in production, use recharts or similar
  const mockData = [
    { label: "Mon", value: 0 },
    { label: "Tue", value: 0 },
    { label: "Wed", value: 0 },
    { label: "Thu", value: 0 },
    { label: "Fri", value: 0 },
    { label: "Sat", value: 0 },
    { label: "Sun", value: 0 },
  ];

  const maxValue = Math.max(...mockData.map((d) => d.value), 1);

  return (
    <div>
      <div className="flex items-end justify-between h-48 space-x-2">
        {mockData.map((day) => (
          <div key={day.label} className="flex-1 flex flex-col items-center">
            <div className="w-full flex flex-col justify-end h-40">
              <div
                className="w-full bg-forge-600 rounded-t-sm min-h-[4px]"
                style={{
                  height: `${Math.max((day.value / maxValue) * 100, 2)}%`,
                }}
              />
            </div>
            <p className="text-gray-500 text-xs mt-2">{day.label}</p>
          </div>
        ))}
      </div>
      <p className="text-gray-500 text-sm text-center mt-4">
        Earnings data will appear once jobs are completed
      </p>
    </div>
  );
}
