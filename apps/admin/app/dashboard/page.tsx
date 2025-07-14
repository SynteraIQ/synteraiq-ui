"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@ui/card";
import { Button } from "@ui/button";
import { MoreHorizontal, User, Settings, Users as UsersIcon, Layers, Bot, Sparkles } from "lucide-react";
import { Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";
import { useMemo } from "react";


ChartJS.register(ArcElement, Tooltip, Legend);

const assistants = [
  { name: "CapEx Assistant", status: "Active", orgs: 4 },
  { name: "HR Assistant", status: "Inactive", orgs: 1 },
  { name: "Tax Assistant", status: "Active", orgs: 2 },
];

const organizations = [
  { name: "GMR Airports", users: 6 },
  { name: "GMR Energy", users: 5 },
  { name: "GMR Roads", users: 2 },
  { name: "GMR Sports", users: 12 },
];

const orgColors = ["#3b82f6", "#6366f1", "#06b6d4", "#a21caf"];

const recentActivity = [
  { text: "Admin Invited anusha@gmr.com", time: "2 h ago" },
  { text: "User ravi@gmr.com was assigned the role Finance in GMR Roads", time: "6 h ago" },
  { text: "HR Assistant status changed from Draft to Inactive", time: "1 day ago" },
];

export default function AdminDashboard() {
  // Donut chart data for assistant status
  const donutData = useMemo(() => {
    const active = assistants.filter(a => a.status === "Active").length;
    const inactive = assistants.filter(a => a.status !== "Active").length;
    return {
      labels: ["Active", "Inactive"],
      datasets: [
        {
          data: [active, inactive],
          backgroundColor: ["#22c55e", "#d1d5db"],
          borderWidth: 2,
        },
      ],
    };
  }, []);

  // Donut chart for organizations by user count
  const orgDonutData = useMemo(() => {
    return {
      labels: organizations.map(o => o.name),
      datasets: [
        {
          data: organizations.map(o => o.users),
          backgroundColor: orgColors,
          borderWidth: 2,
        },
      ],
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {/* Overview Summary Bar */}
      <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row gap-4 sm:gap-8 items-center justify-between bg-white rounded-2xl shadow-md mt-6 mb-10 border border-gray-200">
        <div className="flex items-center gap-3">
          <Bot className="w-7 h-7 text-green-500" />
          <span className="text-2xl font-bold text-green-600">3</span>
          <span className="text-gray-600 text-sm font-medium">Assistants</span>
        </div>
        <div className="flex items-center gap-3">
          <Layers className="w-7 h-7 text-blue-500" />
          <span className="text-2xl font-bold text-blue-600">7</span>
          <span className="text-gray-600 text-sm font-medium">Organizations</span>
        </div>
        <div className="flex items-center gap-3">
          <UsersIcon className="w-7 h-7 text-purple-500" />
          <span className="text-2xl font-bold text-purple-600">25</span>
          <span className="text-gray-600 text-sm font-medium">Users</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="max-w-6xl mx-auto py-0 px-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Grouped Assistant Status + Assistants Table */}
        <Card className="col-span-1 md:col-span-2 lg:col-span-2 shadow-lg rounded-2xl border border-gray-200 bg-white flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <CardTitle className="text-lg font-semibold text-gray-900">Assistants</CardTitle>
            <Button variant="link" className="p-0 h-auto text-sm">View all</Button>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col lg:flex-row gap-8 items-center lg:items-start">
              {/* Donut Chart */}
              <div className="flex flex-col items-center justify-center w-full lg:w-1/3">
                <div className="w-40 h-40 my-2">
                  <Doughnut data={donutData} options={{
                    plugins: {
                      legend: {
                        display: true,
                        position: 'bottom',
                        labels: { color: '#374151', font: { size: 14 } }
                      }
                    },
                    cutout: '70%',
                    responsive: true,
                    maintainAspectRatio: false,
                  }} />
                </div>
                <div className="flex gap-4 mt-2">
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-green-500"></span> <span className="text-sm text-gray-900">Active</span></div>
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-gray-300"></span> <span className="text-sm text-gray-900">Inactive</span></div>
                </div>
              </div>
              {/* Assistants Table */}
              <div className="w-full lg:w-2/3 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-gray-500">
                      <th className="text-left font-normal">Name</th>
                      <th className="text-left font-normal">Status</th>
                      <th className="text-left font-normal">Assigned Orgs</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assistants.map(a => (
                      <tr key={a.name} className="border-t border-gray-200 last:border-b hover:bg-gray-50 transition-colors">
                        <td className="py-2 font-medium text-gray-900">{a.name}</td>
                        <td className="py-2">
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${a.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{a.status}</span>
                        </td>
                        <td className="py-2 text-gray-900">{a.orgs}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Grouped Organizations Donut + Table */}
        <Card className="col-span-1 md:col-span-2 lg:col-span-2 shadow-lg rounded-2xl border border-gray-200 bg-white flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <CardTitle className="text-lg font-semibold text-gray-900">Organizations</CardTitle>
            <Button variant="link" className="p-0 h-auto text-sm">View all</Button>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col lg:flex-row gap-8 items-center lg:items-start">
              {/* Donut Chart */}
              <div className="flex flex-col items-center justify-center w-full lg:w-1/3">
                <div className="w-40 h-40 my-2">
                  <Doughnut data={orgDonutData} options={{
                    plugins: {
                      legend: {
                        display: true,
                        position: 'bottom',
                        labels: { color: '#374151', font: { size: 14 } }
                      }
                    },
                    cutout: '70%',
                    responsive: true,
                    maintainAspectRatio: false,
                  }} />
                </div>
                <div className="flex flex-col gap-2 mt-2">
                  {organizations.map((o, idx) => (
                    <div key={o.name} className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: orgColors[idx % orgColors.length] }}></span>
                      <span className="text-sm text-gray-900">{o.name}</span>
                    </div>
                  ))}
                </div>
              </div>
              {/* Organizations Table */}
              <div className="w-full lg:w-2/3 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-gray-500">
                      <th className="text-left font-normal">Name</th>
                      <th className="text-left font-normal">Users</th>
                    </tr>
                  </thead>
                  <tbody>
                    {organizations.map((o, idx) => (
                      <tr key={o.name} className="border-t border-gray-200 last:border-b hover:bg-gray-50 transition-colors">
                        <td className="py-2 font-medium text-gray-900 flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: orgColors[idx % orgColors.length] }}></span>
                          {o.name}
                        </td>
                        <td className="py-2 text-gray-900">{o.users}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 