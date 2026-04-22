"use client";

interface JobQueueProps {
  operatorAddress: string;
}

interface Job {
  id: string;
  nodeId: number;
  type: string;
  status: "pending" | "running" | "completed" | "failed";
  submittedAt: string;
  duration?: string;
}

export function JobQueue({ operatorAddress: _operatorAddress }: JobQueueProps) {
  // In production, fetch from contract events or indexer
  const jobs: Job[] = [];

  if (jobs.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400">No jobs in queue</p>
        <p className="text-gray-500 text-sm mt-1">
          Jobs assigned to your nodes will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-gray-400 border-b border-gray-800">
            <th className="text-left py-3 px-2">Job ID</th>
            <th className="text-left py-3 px-2">Node</th>
            <th className="text-left py-3 px-2">Type</th>
            <th className="text-left py-3 px-2">Status</th>
            <th className="text-left py-3 px-2">Submitted</th>
            <th className="text-right py-3 px-2">Duration</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
              <td className="py-3 px-2 font-mono text-xs">{job.id}</td>
              <td className="py-3 px-2">Node #{job.nodeId}</td>
              <td className="py-3 px-2">{job.type}</td>
              <td className="py-3 px-2">
                <span
                  className={`px-2 py-1 rounded text-xs font-semibold ${
                    job.status === "completed"
                      ? "bg-green-900/50 text-green-400"
                      : job.status === "failed"
                        ? "bg-red-900/50 text-red-400"
                        : job.status === "running"
                          ? "bg-blue-900/50 text-blue-400"
                          : "bg-yellow-900/50 text-yellow-400"
                  }`}
                >
                  {job.status}
                </span>
              </td>
              <td className="py-3 px-2 text-gray-400">{job.submittedAt}</td>
              <td className="py-3 px-2 text-right">{job.duration || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
