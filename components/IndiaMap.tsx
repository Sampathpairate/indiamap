'use client';

import React, { useState, useRef, useEffect } from 'react';
import { X, MapPin, TrendingUp } from 'lucide-react';
import EChartsReact, { EChartsOption } from 'echarts-for-react';
import * as echarts from 'echarts';

// Comprehensive state data with all 30 states/UTs
const stateData: Record<string, { students: number; teachers: number; schools: number }> = {
  'Andhra Pradesh': { students: 210000, teachers: 7900, schools: 880 },
  'Arunachal Pradesh': { students: 24000, teachers: 900, schools: 110 },
  'Assam': { students: 142000, teachers: 5400, schools: 620 },
  'Bihar': { students: 180000, teachers: 6800, schools: 750 },
  'Chhattisgarh': { students: 88000, teachers: 3300, schools: 380 },
  'Delhi': { students: 125000, teachers: 4700, schools: 580 },
  'Goa': { students: 42000, teachers: 1600, schools: 180 },
  'Gujarat': { students: 235000, teachers: 8800, schools: 1020 },
  'Haryana': { students: 112000, teachers: 4200, schools: 580 },
  'Himachal Pradesh': { students: 72000, teachers: 2800, schools: 380 },
  'Jammu and Kashmir': { students: 85000, teachers: 3200, schools: 450 },
  'Jharkhand': { students: 95000, teachers: 3600, schools: 420 },
  'Karnataka': { students: 220000, teachers: 8300, schools: 950 },
  'Kerala': { students: 125000, teachers: 4700, schools: 540 },
  'Ladakh': { students: 8000, teachers: 300, schools: 40 },
  'Madhya Pradesh': { students: 185000, teachers: 6950, schools: 820 },
  'Maharashtra': { students: 380000, teachers: 14300, schools: 1650 },
  'Manipur': { students: 22000, teachers: 840, schools: 100 },
  'Meghalaya': { students: 32000, teachers: 1200, schools: 140 },
  'Mizoram': { students: 16000, teachers: 600, schools: 70 },
  'Nagaland': { students: 14000, teachers: 530, schools: 60 },
  'Odisha': { students: 180000, teachers: 6800, schools: 780 },
  'Punjab': { students: 95000, teachers: 3600, schools: 520 },
  'Puducherry': { students: 35000, teachers: 1300, schools: 140 },
  'Rajasthan': { students: 280000, teachers: 10500, schools: 1450 },
  'Sikkim': { students: 18000, teachers: 680, schools: 85 },
  'Tamil Nadu': { students: 245000, teachers: 9200, schools: 1050 },
  'Telangana': { students: 165000, teachers: 6200, schools: 720 },
  'Tripura': { students: 28000, teachers: 1050, schools: 120 },
  'Uttar Pradesh': { students: 425000, teachers: 16000, schools: 2200 },
  'Uttarakhand': { students: 68000, teachers: 2600, schools: 340 },
  'West Bengal': { students: 195000, teachers: 7300, schools: 850 },
};

// State name normalization to handle GeoJSON property variations
const normalizeStateName = (name: string | undefined): string | null => {
  if (!name) return null;
  
  const trimmed = name.trim();
  
  // Direct mapping for exact matches
  if (stateData[trimmed]) return trimmed;
  
  // Case-insensitive match
  const lowerName = trimmed.toLowerCase();
  for (const key in stateData) {
    if (key.toLowerCase() === lowerName) return key;
  }
  
  // Partial matching for common variations
  const variations: Record<string, string> = {
    'jammu & kashmir': 'Jammu and Kashmir',
    'jammu and kashmir': 'Jammu and Kashmir',
    'jk': 'Jammu and Kashmir',
    'a&n': 'Andaman and Nicobar',
    'd&n': 'Dadra and Nagar Haveli',
    'dnh': 'Dadra and Nagar Haveli',
  };
  
  if (variations[lowerName]) {
    const mappedName = variations[lowerName];
    return stateData[mappedName] ? mappedName : null;
  }
  
  return null;
};

interface Tooltip {
  visible: boolean;
  x: number;
  y: number;
  state?: string;
  schools?: number;
}

interface SidePanelState {
  open: boolean;
  stateName?: string;
  data?: (typeof stateData)[keyof typeof stateData];
}

interface IndiaMapProps {
  onStateClick?: (stateName: string) => void;
  title?: string;
  showLegend?: boolean;
}

const IndiaMap: React.FC<IndiaMapProps> = ({
  onStateClick,
  title = 'India CBSE Institutions Map',
  showLegend = true,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const echartsRef = useRef<EChartsReact>(null);
  const [hoveredState, setHoveredState] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<Tooltip>({ visible: false, x: 0, y: 0 });
  const [sidePanel, setSidePanel] = useState<SidePanelState>({ open: false });
  const [geoJson, setGeoJson] = useState<any>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const loadAttemptRef = useRef(0);

  // Load GeoJSON data with retry mechanism
  const loadGeoJsonData = async () => {
    try {
      console.log('Starting GeoJSON load...');
      const response = await fetch('/india-map.json');
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Validate GeoJSON structure
      if (!data || !data.type || !data.features) {
        throw new Error('Invalid GeoJSON structure - missing required fields');
      }

      console.log('✓ Successfully loaded GeoJSON', { featureCount: data.features.length });
      setGeoJson(data);
      setMapError(false);

      // Register map with ECharts
      try {
        echarts.registerMap('india', data);
        console.log('✓ ECharts map registered successfully');
      } catch (mapErr) {
        console.error('Failed to register map with ECharts:', mapErr);
        throw new Error(`ECharts registration failed: ${mapErr}`);
      }

      setMapLoaded(true);
      setIsRetrying(false);
      return true;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      console.error('❌ GeoJSON load failed:', errorMsg);
      console.warn('Falling back to SVG circle mode');
      
      setMapError(true);
      setMapLoaded(true);
      setIsRetrying(false);
      return false;
    }
  };

  // Initial load
  useEffect(() => {
    loadGeoJsonData();
  }, []);

  // Retry function
  const handleRetry = async () => {
    console.log('Retrying GeoJSON load...');
    setIsRetrying(true);
    setMapError(false);
    setMapLoaded(false);
    await loadGeoJsonData();
  };

  // Handle mouse move for smooth tooltip tracking
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (hoveredState && tooltip.visible) {
      setTooltip(prev => ({
        ...prev,
        x: e.clientX,
        y: e.clientY,
      }));
    }
  };

  // Handle state hover enter
  const handleStateHoverEnter = (stateName: string, e: any) => {
    const normalizedName = normalizeStateName(stateName);
    if (!normalizedName) return;

    setHoveredState(normalizedName);
    const data = stateData[normalizedName];

    setTooltip({
      visible: true,
      x: e?.pageX || 0,
      y: e?.pageY || 0,
      state: normalizedName,
      schools: data?.schools,
    });
  };

  // Handle state hover leave
  const handleStateHoverLeave = () => {
    setHoveredState(null);
    setTooltip(prev => ({ ...prev, visible: false }));
  };

  // Handle state click
  const handleStateClick = (stateName: string) => {
    const normalizedName = normalizeStateName(stateName);
    if (!normalizedName) return;

    const data = stateData[normalizedName];
    if (data) {
      setSidePanel({
        open: true,
        stateName: normalizedName,
        data,
      });
      onStateClick?.(normalizedName);
    }
  };

  // Get ECharts configuration
  const getEChartsOption = (): EChartsOption => {
    // Convert stateData to GeoJSON feature format for ECharts
    const seriesData = geoJson?.features?.map((feature: any) => ({
      name: feature.properties.name,
      value: stateData[feature.properties.name]?.students || 0,
    })) || [];

    return {
      backgroundColor: 'rgba(241, 245, 249, 0.5)',
      tooltip: {
        show: false, // We're using custom tooltip
      },
      geo: {
        map: 'india',
        roam: true,
        zoom: 1.2,
        label: {
          emphasis: {
            show: false,
          },
        },
        itemStyle: {
          normal: {
            areaColor: 'rgba(99, 102, 241, 0.15)',
            borderColor: '#e5e7eb',
            borderWidth: 1.5,
          },
          emphasis: {
            areaColor: '#ff9933',
            borderColor: '#f97316',
            borderWidth: 2,
            shadowBlur: 8,
            shadowColor: 'rgba(255, 153, 51, 0.3)',
          },
        },
      },
      series: [
        {
          name: 'States',
          type: 'map',
          geoIndex: 0,
          data: seriesData,
          itemStyle: {
            normal: {
              areaColor: 'rgba(99, 102, 241, 0.15)',
              borderColor: '#e5e7eb',
              borderWidth: 1.5,
            },
            emphasis: {
              areaColor: '#ff9933',
              borderColor: '#f97316',
              borderWidth: 2,
              shadowBlur: 8,
              shadowColor: 'rgba(255, 153, 51, 0.3)',
            },
          },
        },
      ],
    };
  };

  // Update chart hovered state
  const updateChartHoveredState = (stateName: string | null) => {
    if (!echartsRef.current) return;
    const echartsInstance = echartsRef.current.getEchartsInstance();
    if (!echartsInstance) return;

    // Dispatch visual map action to highlight
    if (stateName) {
      echartsInstance.dispatchAction({
        type: 'highlight',
        name: stateName,
      });
    } else {
      echartsInstance.dispatchAction({
        type: 'downplay',
      });
    }
  };

  return (
    <div
      ref={containerRef}
      className="w-full h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 flex flex-col"
    >
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <MapPin className="text-blue-600" size={24} />
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        </div>
        <p className="text-sm text-slate-600 mt-1">
          Hover over states to view quick statistics • Click to view detailed analytics
        </p>
      </div>

      {/* Main Content */}
      <div className="flex-1 relative overflow-hidden" onMouseMove={handleMouseMove}>
        {/* ECharts Map (if loaded successfully) */}
        {geoJson && !mapError && (
          <EChartsReact
            ref={echartsRef}
            option={getEChartsOption()}
            style={{ width: '100%', height: '100%' }}
            onEvents={{
              mouseover: (params: any) => {
                const stateName = params.data?.name;
                if (stateName) {
                  handleStateHoverEnter(stateName, params.event);
                  if (echartsRef.current) {
                    updateChartHoveredState(stateName);
                  }
                }
              },
              mouseout: () => {
                handleStateHoverLeave();
                if (echartsRef.current) {
                  updateChartHoveredState(null);
                }
              },
              click: (params: any) => {
                const stateName = params.data?.name;
                if (stateName) {
                  handleStateClick(stateName);
                }
              },
            }}
          />
        )}

        {/* SVG Fallback (if map not loaded or error) */}
        {(!geoJson || mapError) && !mapLoaded && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-slate-600 mb-2">Loading map...</div>
              <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
            </div>
          </div>
        )}

        {/* Error Fallback with SVG */}
        {mapError && mapLoaded && (
          <div className="w-full h-full flex flex-col">
            {/* SVG Fallback Rendering */}
            <svg
              viewBox="0 0 960 1000"
              className="w-full flex-1 cursor-crosshair"
              onMouseMove={handleMouseMove}
              style={{ userSelect: 'none' }}
            >
              <defs>
                <style>{`
                  .india-state-fallback {
                    fill: rgba(99, 102, 241, 0.15);
                    stroke: #e5e7eb;
                    stroke-width: 0.5;
                    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                    cursor: pointer;
                    vector-effect: non-scaling-stroke;
                  }
                  .india-state-fallback:hover {
                    fill: #ff9933;
                    filter: drop-shadow(0 4px 8px rgba(255, 153, 51, 0.3));
                    stroke-width: 1;
                  }
                  .india-state-fallback.active {
                    fill: #ff9933;
                    stroke-width: 1.5;
                  }
                `}</style>
              </defs>

              <rect width="960" height="1000" fill="rgba(241, 245, 249, 0.5)" />

              {/* State Circles Fallback */}
              <g id="india-states-fallback">
                {Object.entries(stateData).map(([stateName], idx) => {
                  const isHovered = hoveredState === stateName;
                  const angle = (idx * 360) / Object.keys(stateData).length;
                  const radius = 250;
                  const x = 480 + radius * Math.cos((angle * Math.PI) / 180);
                  const y = 500 + radius * Math.sin((angle * Math.PI) / 180);

                  return (
                    <g
                      key={stateName}
                      onMouseEnter={(e: any) => handleStateHoverEnter(stateName, e)}
                      onMouseLeave={handleStateHoverLeave}
                      onClick={() => handleStateClick(stateName)}
                    >
                      <circle
                        cx={x}
                        cy={y}
                        r="20"
                        className={`india-state-fallback ${isHovered ? 'active' : ''}`}
                        data-state={stateName}
                      />
                      <text
                        x={x}
                        y={y}
                        textAnchor="middle"
                        dy="0.3em"
                        className="text-xs font-semibold pointer-events-none fill-slate-700"
                      >
                        {stateName.split(' ')[0]}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>

            {/* Error Message Overlay */}
            <div className="absolute inset-0 flex items-start justify-center pt-6 pointer-events-none z-40">
              <div className="bg-amber-50 border-2 border-amber-400 rounded-lg px-5 py-4 max-w-2xl mx-4 shadow-lg pointer-events-auto">
                <div className="flex gap-3">
                  <div className="flex-1">
                    <h3 className="font-bold text-amber-900 mb-2">⚠️ Fallback Mode Active</h3>
                    <p className="text-sm text-amber-800 mb-3">
                      Geographic map data is unavailable, but all features are fully functional!
                    </p>
                    <div className="text-xs text-amber-700 bg-amber-100 rounded px-2 py-1 mb-3">
                      <p className="mb-1"><strong>Debug Info:</strong></p>
                      <ul className="list-disc list-inside space-y-1">
                        <li>GeoJSON path: /india-map.json</li>
                        <li>Status: {mapLoaded ? 'Load attempted' : 'Loading...'}</li>
                        <li>ECharts: Ready</li>
                        <li>Fallback: SVG mode active</li>
                      </ul>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={handleRetry}
                        disabled={isRetrying}
                        className="text-xs px-3 py-1.5 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-400 text-white rounded font-semibold transition"
                      >
                        {isRetrying ? 'Retrying...' : '🔄 Retry Load'}
                      </button>
                      <div className="text-xs text-amber-700 self-center">
                        💡 Check browser console for detailed error logs
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Legend */}
        {showLegend && (
          <div className="absolute bottom-6 left-6 bg-white rounded-lg shadow-lg border border-slate-200 p-4 max-w-xs">
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <TrendingUp size={16} className="text-blue-600" />
              Legend
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-blue-200 border border-white"></div>
                <span className="text-slate-700">Default State</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-orange-400 border border-white shadow-md"></div>
                <span className="text-slate-700">Hovered/Selected State</span>
              </div>
            </div>
          </div>
        )}

        {/* Tooltip */}
        {tooltip.visible && (
          <div
            className="fixed bg-white shadow-xl rounded-lg border border-blue-300 p-3 pointer-events-none z-50
              transition-opacity duration-200"
            style={{
              left: `${tooltip.x + 12}px`,
              top: `${tooltip.y + 12}px`,
              animation: 'fadeIn 0.2s ease-out',
            }}
          >
            <div className="flex items-start gap-2.5">
              <MapPin className="text-blue-600 flex-shrink-0 mt-0.5" size={16} />
              <div>
                <h4 className="font-semibold text-slate-900 text-sm">{tooltip.state}</h4>
                <div className="mt-1 text-xs text-slate-600">
                  <div>Schools: <span className="font-semibold text-slate-900">{tooltip.schools?.toLocaleString() || 'N/A'}</span></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Side Panel Modal */}
      {sidePanel.open && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity"
            onClick={() => setSidePanel({ open: false })}
            style={{ animation: 'fadeIn 0.2s ease-out' }}
          />

          {/* Panel */}
          <div
            className="fixed right-0 top-0 h-full w-full md:w-96 bg-white shadow-2xl overflow-y-auto z-50
              transform transition-transform duration-300"
            style={{
              animation: 'slideInRight 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          >
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 flex items-center justify-between shadow-md">
              <div>
                <h2 className="text-2xl font-bold">{sidePanel.stateName}</h2>
                <p className="text-sm text-blue-100 mt-1">CBSE Statistics</p>
              </div>
              <button
                onClick={() => setSidePanel({ open: false })}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Content */}
            {sidePanel.data && (
              <div className="p-6 space-y-6">
                {/* Main Stats Grid */}
                <div className="space-y-4">
                  {/* Schools Card */}
                  <div
                    className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-lg p-4
                      border border-emerald-300 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                      Educational Institutions
                    </div>
                    <div className="text-3xl font-bold text-emerald-900 mt-2">
                      {sidePanel.data.schools?.toLocaleString()}
                    </div>
                    <div className="text-xs text-emerald-600 mt-1">Schools Affiliated</div>
                  </div>

                  {/* Teachers Card */}
                  <div
                    className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4
                      border border-blue-300 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                      Teaching Faculty
                    </div>
                    <div className="text-3xl font-bold text-blue-900 mt-2">
                      {sidePanel.data.teachers?.toLocaleString()}
                    </div>
                    <div className="text-xs text-blue-600 mt-1">Educators Registered</div>
                  </div>

                  {/* Students Card */}
                  <div
                    className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4
                      border border-purple-300 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="text-xs font-bold text-purple-700 uppercase tracking-wider">
                      Student Enrollment
                    </div>
                    <div className="text-3xl font-bold text-purple-900 mt-2">
                      {sidePanel.data.students?.toLocaleString()}
                    </div>
                    <div className="text-xs text-purple-600 mt-1">Total Students</div>
                  </div>
                </div>

                {/* Metrics */}
                <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg p-4 border border-slate-200">
                  <h3 className="font-semibold text-slate-900 mb-4 text-sm uppercase tracking-wide">
                    Key Metrics
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-slate-200">
                      <span className="text-sm text-slate-600">Avg Students/School</span>
                      <span className="font-bold text-slate-900">
                        {(
                          (sidePanel.data.students ?? 0) /
                          (sidePanel.data.schools ?? 1)
                        ).toFixed(0)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-slate-200">
                      <span className="text-sm text-slate-600">Students/Teacher</span>
                      <span className="font-bold text-slate-900">
                        {(
                          (sidePanel.data.students ?? 0) /
                          (sidePanel.data.teachers ?? 1)
                        ).toFixed(1)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-sm text-slate-600">Teachers/School</span>
                      <span className="font-bold text-slate-900">
                        {(
                          (sidePanel.data.teachers ?? 0) /
                          (sidePanel.data.schools ?? 1)
                        ).toFixed(1)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2 pt-4 border-t border-slate-200">
                  <button
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2.5
                      rounded-lg font-semibold hover:shadow-lg transition-all duration-200"
                  >
                    View Detailed Analytics
                  </button>
                  <button
                    onClick={() => setSidePanel({ open: false })}
                    className="w-full bg-slate-100 text-slate-700 py-2.5 rounded-lg font-semibold
                      hover:bg-slate-200 transition-colors"
                  >
                    Close Panel
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
};

export default IndiaMap;
