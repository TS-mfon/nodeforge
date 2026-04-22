"use client";

export function RevenueChart() {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const data = [0, 0, 0, 0, 0, 0];
  const maxValue = Math.max(...data, 1);

  return (
    <div>
      <div className="flex items-end justify-between h-64 space-x-3">
        {months.map((month, index) => (
          <div key={month} className="flex-1 flex flex-col items-center">
            <div className="w-full flex flex-col justify-end h-52">
              <div
                className="w-full bg-gradient-to-t from-forge-700 to-forge-500 rounded-t-sm min-h-[4px]"
                style={{
                  height: `${Math.max((data[index] / maxValue) * 100, 2)}%`,
                }}
              />
            </div>
            <p className="text-gray-500 text-xs mt-2">{month}</p>
            <p className="text-gray-600 text-xs">{data[index]} ETH</p>
          </div>
        ))}
      </div>
      <p className="text-gray-500 text-sm text-center mt-6">
        Revenue data will populate as your nodes complete jobs
      </p>
    </div>
  );
}
