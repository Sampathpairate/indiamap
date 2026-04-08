# India Map Component - Code Examples & Recipes

Quick reference guide with practical code examples for common use cases.

## 📋 Table of Contents
1. [Basic Usage](#basic-usage)
2. [Handling State Selection](#handling-state-selection)
3. [Custom Data Integration](#custom-data-integration)
4. [Styling Customization](#styling-customization)
5. [Advanced Features](#advanced-features)
6. [Integration Patterns](#integration-patterns)
7. [Error Handling](#error-handling)
8. [Performance Optimization](#performance-optimization)

---

## Basic Usage

### Minimal Example
```typescript
import IndiaMap from '@/components/IndiaMap';

export default function Page() {
  return <IndiaMap />;
}
```

### With Props
```typescript
import IndiaMap from '@/components/IndiaMap';

export default function Dashboard() {
  return (
    <div className="w-full h-screen bg-gray-50">
      <IndiaMap 
        title="CBSE Institutions Map"
        showLegend={true}
      />
    </div>
  );
}
```

### Full-Screen Implementation
```typescript
export default function MapPage() {
  return (
    <div className="fixed inset-0 w-screen h-screen">
      <IndiaMap 
        title="National Education Overview"
        showLegend={true}
      />
    </div>
  );
}
```

---

## Handling State Selection

### With Callback Handler
```typescript
import { useState } from 'react';
import IndiaMap from '@/components/IndiaMap';

export default function Dashboard() {
  const [selectedState, setSelectedState] = useState<string | null>(null);

  const handleStateClick = (stateName: string) => {
    setSelectedState(stateName);
    console.log(`Selected: ${stateName}`);
  };

  return (
    <div className="flex gap-4">
      <div className="flex-1">
        <IndiaMap onStateClick={handleStateClick} />
      </div>
      {selectedState && (
        <div className="w-64 p-4 bg-white rounded-lg shadow">
          <h3 className="font-bold">{selectedState}</h3>
          <p>You selected this state</p>
        </div>
      )}
    </div>
  );
}
```

### Navigate to State Dashboard
```typescript
import { useRouter } from 'next/navigation';
import IndiaMap from '@/components/IndiaMap';

export default function MapExplorer() {
  const router = useRouter();

  const handleStateClick = (state: string) => {
    // Navigate to state-specific dashboard
    router.push(`/dashboard/state/${encodeURIComponent(state)}`);
  };

  return <IndiaMap onStateClick={handleStateClick} />;
}
```

### Multi-State Comparison
```typescript
import { useState } from 'react';
import IndiaMap from '@/components/IndiaMap';

export default function ComparisonTool() {
  const [selectedStates, setSelectedStates] = useState<string[]>([]);

  const toggleState = (state: string) => {
    setSelectedStates(prev => 
      prev.includes(state)
        ? prev.filter(s => s !== state)
        : [...prev, state]
    );
  };

  return (
    <div>
      <IndiaMap onStateClick={toggleState} />
      <div className="p-4">
        <h3>Selected States ({selectedStates.length})</h3>
        <div className="flex flex-wrap gap-2">
          {selectedStates.map(state => (
            <span key={state} className="px-3 py-1 bg-blue-100 rounded">
              {state}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
```

---

## Custom Data Integration

### Replace State Data
```typescript
// Create a custom component extending IndiaMap
import IndiaMap from '@/components/IndiaMap';

const customStateData = {
  'Andhra Pradesh': { students: 500000, teachers: 20000, schools: 2500 },
  'Arunachal Pradesh': { students: 50000, teachers: 2000, schools: 250 },
  // ... all 30 states
};

// Note: You'd need to modify IndiaMap.tsx to accept data as prop
// For now, update the stateData object directly in IndiaMap.tsx
```

### Load Data from API
```typescript
import { useEffect, useState } from 'react';
import IndiaMap from '@/components/IndiaMap';

interface StateStats {
  [state: string]: {
    students: number;
    teachers: number;
    schools: number;
  };
}

export default function DynamicMap() {
  const [data, setData] = useState<StateStats>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/cbse-stats');
        const stats = await response.json();
        setData(stats);
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  if (loading) return <div>Loading map...</div>;

  return <IndiaMap />;
}
```

### Time-Series Data
```typescript
import { useState } from 'react';
import IndiaMap from '@/components/IndiaMap';

interface YearData {
  [year: number]: {
    [state: string]: {
      students: number;
      teachers: number;
      schools: number;
    };
  };
}

export default function TimeSeriesMap() {
  const [year, setYear] = useState(2023);
  
  const yearData: YearData = {
    2020: { /* 2020 data */ },
    2021: { /* 2021 data */ },
    2022: { /* 2022 data */ },
    2023: { /* 2023 data */ },
  };

  return (
    <div>
      <input 
        type="range" 
        min="2020" 
        max="2023" 
        value={year}
        onChange={(e) => setYear(Number(e.target.value))}
      />
      <p>Year: {year}</p>
      <IndiaMap />
    </div>
  );
}
```

---

## Styling Customization

### Custom Theme
```typescript
// Create IndiaMapCustom.tsx wrapper
import IndiaMap from '@/components/IndiaMap';
import './IndiaMapCustom.css';

export default function CustomThemeMap() {
  return (
    <div className="custom-theme">
      <IndiaMap showLegend={true} />
    </div>
  );
}
```

```css
/* IndiaMapCustom.css */
.custom-theme {
  --primary-color: #1e40af;
  --accent-color: #dc2626;
  --background-color: #f3f4f6;
}

.custom-theme .india-state {
  fill: var(--primary-color);
  opacity: 0.7;
}

.custom-theme .india-state:hover {
  fill: var(--accent-color);
  opacity: 1;
}
```

### Dark Mode
```typescript
import { useEffect, useState } from 'react';
import IndiaMap from '@/components/IndiaMap';

export default function DarkModeMap() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDark(isDarkMode);
  }, []);

  return (
    <div className={isDark ? 'dark' : 'light'}>
      <IndiaMap />
    </div>
  );
}
```

---

## Advanced Features

### Adding Custom Overlay
```typescript
import { useState } from 'react';
import IndiaMap from '@/components/IndiaMap';

export default function MapWithOverlay() {
  const [overlay, setOverlay] = useState(false);

  return (
    <div className="relative w-full h-screen">
      <IndiaMap />
      {overlay && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg">
            <p>Custom overlay content</p>
            <button onClick={() => setOverlay(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
```

### State Highlighting
```typescript
import { useState } from 'react';
import IndiaMap from '@/components/IndiaMap';

const highlightStates = [
  'Delhi',
  'Maharashtra',
  'Tamil Nadu',
  'Karnataka'
];

export default function HighlightedMap() {
  return (
    <div className="w-full h-screen">
      <IndiaMap />
      <style>{`
        .highlighted-state {
          stroke: #ff0000;
          stroke-width: 3;
          filter: drop-shadow(0 0 10px rgba(255, 0, 0, 0.8));
        }
      `}</style>
    </div>
  );
}
```

### Export Functionality
```typescript
import { useRef } from 'react';
import IndiaMap from '@/components/IndiaMap';
import html2canvas from 'html2canvas';

export default function ExportableMap() {
  const mapRef = useRef<HTMLDivElement>(null);

  const exportAsImage = async () => {
    if (!mapRef.current) return;
    
    const canvas = await html2canvas(mapRef.current);
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `india-map-${new Date().toISOString()}.png`;
    link.click();
  };

  return (
    <div>
      <button 
        onClick={exportAsImage}
        className="px-4 py-2 bg-blue-600 text-white rounded"
      >
        Export as Image
      </button>
      <div ref={mapRef}>
        <IndiaMap />
      </div>
    </div>
  );
}
```

### Print Functionality
```typescript
import IndiaMap from '@/components/IndiaMap';

export default function PrintableMap() {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div>
      <button 
        onClick={handlePrint}
        className="no-print px-4 py-2 bg-blue-600 text-white rounded"
      >
        Print Map
      </button>
      <div className="print:h-screen">
        <IndiaMap />
      </div>
    </div>
  );
}
```

---

## Integration Patterns

### With React Router
```typescript
import { useParams } from 'react-router-dom';
import IndiaMap from '@/components/IndiaMap';

export default function StateDetail() {
  const { stateName } = useParams();

  const handleStateClick = (state: string) => {
    window.location.hash = `/state/${state}`;
  };

  return <IndiaMap onStateClick={handleStateClick} />;
}
```

### With Table/List
```typescript
import { useState } from 'react';
import IndiaMap from '@/components/IndiaMap';

interface StateStats {
  name: string;
  students: number;
  teachers: number;
  schools: number;
}

export default function MapWithTable() {
  const [selectedState, setSelectedState] = useState<StateStats | null>(null);

  const states: StateStats[] = [
    { name: 'Andhra Pradesh', students: 500000, teachers: 20000, schools: 2500 },
    // ... more states
  ];

  const handleRowClick = (state: StateStats) => {
    setSelectedState(state);
  };

  return (
    <div className="flex">
      <div className="flex-1">
        <IndiaMap 
          onStateClick={(name) => {
            const state = states.find(s => s.name === name);
            if (state) handleRowClick(state);
          }}
        />
      </div>
      <div className="w-64 overflow-y-auto">
        <table>
          <thead>
            <tr>
              <th>State</th>
              <th>Schools</th>
            </tr>
          </thead>
          <tbody>
            {states.map(state => (
              <tr 
                key={state.name}
                onClick={() => handleRowClick(state)}
                className={selectedState?.name === state.name ? 'bg-blue-100' : ''}
              >
                <td>{state.name}</td>
                <td>{state.schools}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

### With Charts/Analytics
```typescript
import { useState } from 'react';
import IndiaMap from '@/components/IndiaMap';
import { LineChart, Line, XAxis, YAxis } from 'recharts';

export default function MapWithChart() {
  const [selectedState, setSelectedState] = useState('Uttar Pradesh');

  const chartData = {
    'Uttar Pradesh': [
      { year: 2020, schools: 2000 },
      { year: 2021, schools: 2100 },
      { year: 2022, schools: 2200 },
      { year: 2023, schools: 2300 },
    ],
    // ... more states
  };

  return (
    <div className="grid grid-cols-2">
      <IndiaMap onStateClick={setSelectedState} />
      <LineChart data={chartData[selectedState]}>
        <XAxis dataKey="year" />
        <YAxis />
        <Line type="monotone" dataKey="schools" stroke="#8884d8" />
      </LineChart>
    </div>
  );
}
```

---

## Error Handling

### Safe State Access
```typescript
import IndiaMap from '@/components/IndiaMap';

export default function SafeMap() {
  const handleStateClick = (state: string) => {
    try {
      // Component uses optional chaining internally
      // All data access is safe: data?.schools?.toLocaleString() || 'N/A'
      console.log(`Selected: ${state}`);
    } catch (error) {
      console.error('Error processing state:', error);
    }
  };

  return (
    <div>
      <IndiaMap onStateClick={handleStateClick} />
      <ErrorBoundary>
        <IndiaMap />
      </ErrorBoundary>
    </div>
  );
}
```

### With Error Boundary
```typescript
import { useState } from 'react';
import IndiaMap from '@/components/IndiaMap';

export default function MapWithErrorBoundary() {
  const [error, setError] = useState(null);

  if (error) {
    return (
      <div className="p-4 bg-red-100 rounded">
        <h3>Error loading map</h3>
        <button onClick={() => setError(null)}>Retry</button>
      </div>
    );
  }

  return (
    <div onError={(e) => setError(e)}>
      <IndiaMap />
    </div>
  );
}
```

---

## Performance Optimization

### Lazy Loading
```typescript
import { lazy, Suspense } from 'react';

const IndiaMapLazy = lazy(() => import('@/components/IndiaMap'));

export default function OptimizedPage() {
  return (
    <Suspense fallback={<div>Loading map...</div>}>
      <IndiaMapLazy />
    </Suspense>
  );
}
```

### Memoization
```typescript
import { memo } from 'react';
import IndiaMap from '@/components/IndiaMap';

const MemoizedMap = memo(IndiaMap);

export default function Parent() {
  return <MemoizedMap />;
}
```

### Event Debouncing
```typescript
import { useState, useCallback } from 'react';
import IndiaMap from '@/components/IndiaMap';

export default function DebouncedMap() {
  const [state, setState] = useState('');

  const handleStateClick = useCallback((stateName: string) => {
    setState(stateName);
  }, []);

  return <IndiaMap onStateClick={handleStateClick} />;
}
```

---

## 🎯 Quick Recipes Summary

| Use Case | Pattern |
|----------|---------|
| Show map | `<IndiaMap />` |
| Handle clicks | `<IndiaMap onStateClick={handler} />` |
| Custom title | `<IndiaMap title="Custom Title" />` |
| Remove legend | `<IndiaMap showLegend={false} />` |
| Full screen | Wrap in `fixed inset-0` div |
| Export image | Use `html2canvas` |
| Print | Use `window.print()` |
| Dark mode | Add CSS wrapper |
| Responsive | Component handles it automatically |
| Error handling | Component uses optional chaining |

---

**For more details, see INDIA_MAP_GUIDE.md and IMPLEMENTATION_SUMMARY.md**
