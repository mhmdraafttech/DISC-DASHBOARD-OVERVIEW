"use client";

import { useEffect, useState } from "react";
import { mainSupabase } from "../lib/supabase";
import { AgGridReact } from "ag-grid-react";
import { TDashboardData } from "@/types/dashboard-types";

import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
ModuleRegistry.registerModules([AllCommunityModule]);

import "ag-grid-community/styles/ag-theme-alpine.css";
// charts modules
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

export default function Home() {
  // charts state
  const [rowData, setRowData] = useState([]);
  const [colDefs, setColDefs] = useState([]);
  // handle the filters
  const [filters, setFilters] = useState({
    date: "all",
    method: "all",
    status: "all",
    branch: "all",
    service: "all",
  });

  // handle animated state
  const [animatedActive, setAnimatedActive] = useState(0);
  const [animatedCancelled, setAnimatedCancelled] = useState(0);

  // handle time zone state
  const [uaeTime, setUaeTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      // update the timezone state
      const now = new Date().toLocaleTimeString("en-GB", {
        timeZone: "Asia/Dubai",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      setUaeTime(now);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // the below func it handles the first render when the project mounts
  useEffect(() => {
    getData();
  }, []);

  async function getData() {
    const { data, error } = await mainSupabase.from("Appointments").select("*");

    if (!error) {
      setRowData(data);

      if (data.length > 0) {
        const keys = Object.keys(data[0]).filter(
          (key) =>
            key !== "slot_key" &&
            key !== "Slot_key" &&
            key !== "Created_at" &&
            key !== "created_at",
        );

        const orderedKeys = [];

        keys.forEach((key) => {
          if (key !== "Status") {
            orderedKeys.push(key);
          }

          if (key === "Branch") {
            orderedKeys.push("Status");
          }
        });

        const columns = orderedKeys.map((key) => {
          if (key === "Status") {
            return {
              field: key,
              sortable: true,
              resizable: true,
              width: 160,
              headerClass: "center-header",
              cellRenderer: (params) => {
                const value = params.value;

                let bg = "#e5e7eb";
                let color = "#374151";

                if (value === "Confirmed") {
                  bg = "#dcfce7";
                  color = "#166534";
                } else if (value === "Rescheduled") {
                  bg = "#fef9c3";
                  color = "#854d0e";
                } else if (value === "Cancelled") {
                  bg = "#fee2e2";
                  color = "#991b1b";
                }

                return (
                  <div
                    style={{
                      padding: "6px 14px",
                      borderRadius: "999px",
                      fontSize: "13px",
                      fontWeight: "600",
                      background: bg,
                      color: color,
                      textAlign: "center",
                      margin: "auto",
                    }}
                  >
                    {value}
                  </div>
                );
              },
            };
          }

          return {
            field: key,
            sortable: true,
            resizable: true,
            minWidth: 80,
            cellStyle: {
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            },
            headerClass: "center-header",
          };
        });

        setColDefs(columns);
      }
    }
  }

  const getFilteredData = () => {
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    const formatDate = (date) => date.toISOString().split("T")[0];

    const todayStr = formatDate(today);
    const tomorrowStr = formatDate(tomorrow);

    return rowData.filter((row) => {
      if (filters.date === "today" && row.Date !== todayStr) return false;
      if (filters.date === "tomorrow" && row.Date !== tomorrowStr) return false;

      if (filters.method !== "all" && row.Method !== filters.method)
        return false;
      if (filters.status !== "all" && row.Status !== filters.status)
        return false;
      if (filters.branch !== "all" && row.Branch !== filters.branch)
        return false;
      if (filters.service !== "all" && row.Service !== filters.service)
        return false;

      return true;
    });
  };

  const activeCount = getFilteredData().filter(
    (r) => r.Status === "Confirmed" || r.Status === "Rescheduled",
  ).length;

  const cancelledCount = getFilteredData().filter(
    (r) => r.Status === "Cancelled",
  ).length;

  // 🔥 method data
  const methodCounts = {};
  rowData.forEach((row) => {
    if (row.Method) {
      methodCounts[row.Method] = (methodCounts[row.Method] || 0) + 1;
    }
  });

  const methodData = Object.entries(methodCounts).map(([name, value]) => ({
    name,
    value,
  }));

  const totalMethods = methodData.reduce((sum, item) => sum + item.value, 0);

  // 🔥 branch data
  const branchCounts = {};

  rowData.forEach((row) => {
    if (row.Branch) {
      branchCounts[row.Branch] = (branchCounts[row.Branch] || 0) + 1;
    }
  });

  const branchData = Object.entries(branchCounts).map(([name, value]) => ({
    name,
    value,
  }));

  // 🔥 service data
  const serviceCounts = {};

  rowData.forEach((row) => {
    if (row.Service) {
      serviceCounts[row.Service] = (serviceCounts[row.Service] || 0) + 1;
    }
  });

  const serviceData = Object.entries(serviceCounts).map(([name, value]) => ({
    name,
    value,
  }));

  useEffect(() => {
    setAnimatedActive(0);
    setAnimatedCancelled(0);

    let frame = 0;
    const totalFrames = 30;

    const animate = () => {
      frame++;
      const progress = frame / totalFrames;
      const easeOut = 1 - Math.pow(1 - progress, 3);

      setAnimatedActive(Math.floor(activeCount * easeOut));
      setAnimatedCancelled(Math.floor(cancelledCount * easeOut));

      if (frame < totalFrames) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [activeCount, cancelledCount]);

  const onGridReady = (params) => {
    setTimeout(() => {
      const allColumns = params.api.getColumns();
      params.api.autoSizeColumns(allColumns.map((col) => col.getId()));
    }, 200);
  };

  return (
    <div
      style={{
        background: "#f8fafc",
        minHeight: "100vh",
        padding: "30px",
        color: "#1e293b",
        fontFamily: "sans-serif",
      }}
    >
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        {/* LEFT */}
        <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
          <img src="/logo.png" style={{ width: "70px" }} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                fontSize: "50px",
                fontWeight: "bold",
                color: "#4d8f00",
              }}
            >
              DISC
            </span>
            <span
              style={{
                fontSize: "18px",
                color: "#6b7280",
              }}
            >
              DASHBOARD-OVERVIEW
            </span>
          </div>
        </div>

        {/* 🔥 CLOCK (NEW - MIDDLE) */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* TIME */}
          <div
            style={{
              fontSize: "32px",
              fontWeight: "600",
              color: "#0f172a",
              letterSpacing: "2px",
              padding: "10px 22px",
              borderRadius: "16px",
              background: "rgba(255,255,255,0.6)",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
              boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
              fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
              transition: "all 0.3s ease",
            }}
            className="clock-apple"
          >
            {uaeTime}
          </div>

          {/* DATE */}
          <div
            style={{
              marginTop: "6px",
              fontSize: "13px",
              color: "#64748b",
              fontWeight: "500",
            }}
          >
            {new Date().toLocaleDateString("en-GB", {
              timeZone: "Asia/Dubai",
              weekday: "short",
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </div>

          {/* GREETING */}
          <div
            style={{
              marginTop: "2px",
              fontSize: "12px",
              color: "#94a3b8",
            }}
          >
            {(() => {
              const hour = new Date().toLocaleString("en-US", {
                hour: "numeric",
                hour12: false,
                timeZone: "Asia/Dubai",
              });

              if (hour < 12) return "Good Morning";
              if (hour < 18) return "Good Afternoon";
              return "Good Evening";
            })()}
          </div>
        </div>

        {/* RIGHT */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: "12px",
          }}
        >
          <div className="stat-card add-btn horizontal">
            <span>+ Add Appointment</span>
          </div>

          <div style={{ display: "flex", gap: "12px" }}>
            <div className="stat-card active">
              <span className="stat-label">Active</span>
              <span className="stat-value">{animatedActive}</span>
            </div>

            <div className="stat-card cancelled">
              <span className="stat-label">Cancelled</span>
              <span className="stat-value">{animatedCancelled}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 🔥 METHOD CHART ONLY */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "20px",
          marginBottom: "20px",
          alignItems: "stretch",
        }}
      >
        <div
          style={{
            background: "#ffffff",
            borderRadius: "16px",
            padding: "12px",
            boxShadow: "0 8px 20px rgba(0,0,0,0.05)",
            height: "220px", // 👈 نفس الارتفاع للجميع
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie
                data={methodData}
                dataKey="value"
                nameKey="name"
                innerRadius={45}
                outerRadius={65}
              >
                {methodData.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={entry.name === "self-paid" ? "#4d8f00" : "#facc15"}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          {/* 🔥 NEW LEGEND */}
          <div style={{ textAlign: "center", marginTop: "10px" }}>
            <div
              style={{
                fontWeight: "600",
                fontSize: "14px",
                marginBottom: "6px",
              }}
            >
              Method Distribution
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "16px",
                flexWrap: "wrap",
              }}
            >
              {methodData.map((item, index) => {
                const percent = totalMethods
                  ? Math.round((item.value / totalMethods) * 100)
                  : 0;

                const color = item.name === "self-paid" ? "#4d8f00" : "#facc15";

                return (
                  <div
                    key={index}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "13px",
                      color: "#334155",
                      fontWeight: "500",
                    }}
                  >
                    <div
                      style={{
                        width: "10px",
                        height: "10px",
                        borderRadius: "2px",
                        background: color,
                      }}
                    />
                    {item.name} ({percent}%)
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div
          style={{
            background: "#ffffff",
            borderRadius: "16px",
            padding: "12px",
            boxShadow: "0 8px 20px rgba(0,0,0,0.05)",
            height: "220px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <ResponsiveContainer width="100%" height={150}>
            <BarChart
              data={branchData}
              margin={{ top: 10, right: 10, left: 10, bottom: 5 }}
            >
              <XAxis
                dataKey="name"
                interval={0}
                angle={-20}
                textAnchor="end"
                height={50}
                tick={{ fontSize: 11 }}
              />

              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />

              <Tooltip />

              <Bar dataKey="value" radius={[10, 10, 0, 0]} fill="#4d8f00" />
            </BarChart>
          </ResponsiveContainer>
          <div
            style={{
              fontWeight: "600",
              fontSize: "14px",
              marginBottom: "10px",
              textAlign: "center",
            }}
          >
            Branch Distribution
          </div>
        </div>
        <div
          style={{
            background: "#ffffff",
            borderRadius: "16px",
            padding: "12px",
            boxShadow: "0 8px 20px rgba(0,0,0,0.05)",
            height: "220px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <ResponsiveContainer width="100%" height={150}>
            <BarChart
              data={serviceData}
              layout="vertical"
              margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
            >
              <XAxis
                type="number"
                allowDecimals={false}
                tickCount={5}
                tick={{ fontSize: 11 }}
              />

              <YAxis
                dataKey="name"
                type="category"
                width={160}
                tick={{ fontSize: 11 }}
              />

              <Tooltip />

              <Bar dataKey="value" radius={[0, 10, 10, 0]} fill="#cbd5e1" />
            </BarChart>
          </ResponsiveContainer>

          <div
            style={{
              fontWeight: "600",
              fontSize: "14px",
              marginBottom: "10px",
              textAlign: "center",
            }}
          >
            Service Distribution
          </div>
        </div>
      </div>

      {/* FILTERS */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
          gap: "16px",
          marginBottom: "20px",
        }}
      >
        {/* Date */}
        <select
          style={filterStyle}
          value={filters.date}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, date: e.target.value }))
          }
        >
          <option value="all">All Dates</option>
          <option value="today">Today</option>
          <option value="tomorrow">Tomorrow</option>
        </select>

        {/* Method */}
        <select
          style={filterStyle}
          value={filters.method}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, method: e.target.value }))
          }
        >
          <option value="all">All Methods</option>
          <option value="self-paid">Self-paid</option>
          <option value="health insurance">Health insurance</option>
        </select>

        {/* Status */}
        <select
          style={filterStyle}
          value={filters.status}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, status: e.target.value }))
          }
        >
          <option value="all">All Status</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Rescheduled">Rescheduled</option>
          <option value="Cancelled">Cancelled</option>
        </select>

        {/* Branch */}
        <select
          style={filterStyle}
          value={filters.branch}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, branch: e.target.value }))
          }
        >
          <option value="all">All Branches</option>
          <option value="JLT">JLT</option>
          <option value="DHCC">DHCC</option>
          <option value="Central Padel (Al-Qouz)">
            Central Padel (Al-Qouz)
          </option>
          <option value="Abu Dhabi">Abu Dhabi</option>
          <option value="Disc Diagnostic Center">Disc Diagnostic Center</option>
        </select>

        {/* Service */}
        <select
          style={filterStyle}
          value={filters.service}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, service: e.target.value }))
          }
        >
          <option value="all">All Services</option>
          <option value="Medical services">Medical services</option>
          <option value="Rehabilitation & manual therapy">
            Rehabilitation & manual therapy
          </option>
          <option value="Diagnostic services">Diagnostic services</option>
          <option value="Performance, wellness & specialized programs">
            Performance, wellness & specialized programs
          </option>
        </select>
      </div>

      {/* TABLE */}
      <div
        style={{
          background: "#ffffff",
          borderRadius: "14px",
          boxShadow: "0 8px 25px rgba(0,0,0,0.05)",
          overflow: "hidden",
        }}
      >
        <div className="ag-theme-alpine custom-grid" style={{ height: "75vh" }}>
          <AgGridReact
            rowData={getFilteredData()}
            columnDefs={colDefs}
            onGridReady={onGridReady}
          />
        </div>
      </div>

      <style jsx global>{`
        .stat-card {
          padding: 10px 16px;
          border-radius: 14px;
          display: flex;
          flex-direction: column;
          align-items: center;
          transition: all 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-4px) scale(1.05);
        }

        .stat-card.active {
          background: linear-gradient(135deg, #dcfce7, #86efac);
          color: #065f46;
          box-shadow: 0 6px 20px rgba(34, 197, 94, 0.25);
        }

        .stat-card.cancelled {
          background: linear-gradient(135deg, #fee2e2, #fecaca);
          color: #7f1d1d;
          box-shadow: 0 6px 20px rgba(239, 68, 68, 0.25);
        }

        .add-btn {
          background: linear-gradient(135deg, #4d8f00, #84cc16);
          color: white;
          box-shadow: 0 6px 20px rgba(77, 143, 0, 0.35);
          cursor: pointer;
        }

        .stat-label {
          font-size: 12px;
          opacity: 0.8;
        }

        .stat-value {
          font-size: 22px;
          font-weight: bold;
        }

        select {
          appearance: none;
          text-align: center;
          text-align-last: center;
          background: #64748b;
          color: white;
          border: none;
        }

        .custom-grid .ag-header {
          background-color: #64748b !important;
        }

        .custom-grid .ag-header-cell-label {
          justify-content: center;
        }

        .custom-grid .ag-header-cell-text {
          display: inline-block !important;
          width: fit-content !important;
          max-width: max-content !important;
          white-space: nowrap;
          margin: 0 auto;
          text-align: center;
          color: white !important;

          padding: 4px 10px;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(6px);
        }
      `}</style>
    </div>
  );
}

const filterStyle = {
  padding: "12px 16px",
  borderRadius: "14px",
  background: "#64748b",
  color: "#ffffff",
  fontWeight: "500",
  fontSize: "14px",
  height: "48px",
};
