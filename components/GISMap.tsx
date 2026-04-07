import React, { useEffect, useRef, useState } from 'react';
import { Globe, Search, Plus, Minus, Navigation } from 'lucide-react';
import { STATES_INDIA } from '../constants';

import esriConfig from "@arcgis/core/config.js";
import * as intl from "@arcgis/core/intl.js";
import ArcGISMap from "@arcgis/core/Map.js";
import MapView from "@arcgis/core/views/MapView.js";
import Graphic from "@arcgis/core/Graphic.js";
import Point from "@arcgis/core/geometry/Point.js";
import SimpleMarkerSymbol from "@arcgis/core/symbols/SimpleMarkerSymbol.js";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer.js";

// CRITICAL: Point to the root of the CDN version for all assets
esriConfig.assetsPath = "https://js.arcgis.com/4.31/";
esriConfig.request.useIdentity = false;

// Force locale to prevent "could not fetch component message bundle" errors
intl.setLocale("en");

const GISMap: React.FC = () => {
  const mapDiv = useRef<HTMLDivElement>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [selectedState, setSelectedState] = useState('Delhi');
  const viewRef = useRef<MapView | null>(null);
  const graphicsLayerRef = useRef<GraphicsLayer | null>(null);

  const stateBounds: Record<string, { center: [number, number], zoom: number }> = {
    'National View': { center: [78.9629, 22.5937], zoom: 5 },
    'All India': { center: [78.9629, 22.5937], zoom: 5 },
    'Delhi': { center: [77.1025, 28.7041], zoom: 11 },
    'Maharashtra': { center: [73.8567, 18.5204], zoom: 7 },
    'Uttar Pradesh': { center: [80.9462, 26.8467], zoom: 7 },
    'Tamil Nadu': { center: [78.6569, 11.1271], zoom: 7 },
    'Karnataka': { center: [77.5946, 12.9716], zoom: 8 },
    'Gujarat': { center: [72.1919, 22.2587], zoom: 7 }
  };

  useEffect(() => {
    let active = true;
    
    const initMap = async () => {
      if (!mapDiv.current || !active) return;

      try {
        const map = new ArcGISMap({
          basemap: "gray-vector" // Standard vector basemap
        });

        const view = new MapView({
          container: mapDiv.current,
          map: map,
          center: stateBounds[selectedState]?.center || [77.1025, 28.7041],
          zoom: stateBounds[selectedState]?.zoom || 11,
          // Bypassing default widgets to avoid 'compassNeedle24', 'plus16' icon errors from CDN
          ui: { components: [] } 
        });

        viewRef.current = view;

        const schoolLayer = new GraphicsLayer({ id: 'schoolsLayer' });
        graphicsLayerRef.current = schoolLayer;
        map.add(schoolLayer);

        await view.when();
        
        if (active) {
          setMapLoaded(true);
          drawSchools(selectedState);
        }
      } catch (err: any) {
        console.warn("ArcGIS Initialize Error:", err?.message);
      }
    };

    initMap();

    return () => {
      active = false;
      if (viewRef.current) {
        viewRef.current.destroy();
        viewRef.current = null;
      }
    };
  }, []);

  const drawSchools = (state: string) => {
    if (!graphicsLayerRef.current) return;
    
    graphicsLayerRef.current.removeAll();
    const schools: Graphic[] = [];
    const center = stateBounds[state]?.center || [77.1025, 28.7041];
    
    for (let i = 0; i < 40; i++) {
      const spread = state === 'Delhi' ? 0.15 : 2.0;
      const pt = new Point({
        longitude: center[0] + (Math.random() - 0.5) * spread,
        latitude: center[1] + (Math.random() - 0.5) * spread
      });

      schools.push(new Graphic({
        geometry: pt,
        symbol: new SimpleMarkerSymbol({
          color: i % 3 === 0 ? [0, 102, 204, 0.9] : [255, 153, 51, 0.9],
          size: 10,
          outline: { color: [255, 255, 255], width: 1.5 }
        }),
        attributes: {
          Name: `Institution ${state}-${1000 + i}`,
          UDISE: `09${Math.floor(Math.random()*900000)}`
        }
      }));
    }
    graphicsLayerRef.current.addMany(schools);
  };

  const handleFilterUpdate = () => {
    if (viewRef.current && stateBounds[selectedState]) {
      viewRef.current.goTo({
        center: stateBounds[selectedState].center,
        zoom: stateBounds[selectedState].zoom
      }, { duration: 1500 });
      
      drawSchools(selectedState);
    }
  };

  const zoomIn = () => viewRef.current?.zoom !== undefined && (viewRef.current.zoom += 1);
  const zoomOut = () => viewRef.current?.zoom !== undefined && (viewRef.current.zoom -= 1);
  const resetCompass = () => viewRef.current?.goTo({ rotation: 0 });

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[2rem] h-[600px] shadow-2xl relative overflow-hidden border border-slate-200 dark:border-slate-800 no-print">
      {/* Map Container - Explicitly taking full size */}
      <div 
        ref={mapDiv} 
        className="absolute inset-0 w-full h-full" 
        style={{ height: '100%', width: '100%' }}
      ></div>

      {!mapLoaded && (
        <div className="absolute inset-0 z-50 bg-[#F1F5F9] dark:bg-slate-900 flex flex-col items-center justify-center gap-6">
           <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
           <p className="text-blue-600 dark:text-blue-400 font-black uppercase tracking-widest text-[9px]">Synchronizing Spatial Registry...</p>
        </div>
      )}

      {/* Manual UI Controls to bypass Calcite Icon Errors */}
      <div className="absolute left-4 bottom-8 z-20 flex flex-col gap-2">
        <button onClick={zoomIn} className="w-10 h-10 bg-white/95 dark:bg-slate-800 text-slate-700 dark:text-white rounded-lg shadow-xl flex items-center justify-center hover:bg-white transition-all border border-slate-200 dark:border-slate-700">
          <Plus size={18} />
        </button>
        <button onClick={zoomOut} className="w-10 h-10 bg-white/95 dark:bg-slate-800 text-slate-700 dark:text-white rounded-lg shadow-xl flex items-center justify-center hover:bg-white transition-all border border-slate-200 dark:border-slate-700">
          <Minus size={18} />
        </button>
        <button onClick={resetCompass} className="w-10 h-10 bg-white/95 dark:bg-slate-800 text-slate-700 dark:text-white rounded-lg shadow-xl flex items-center justify-center hover:bg-white transition-all border border-slate-200 dark:border-slate-700">
          <Navigation size={18} />
        </button>
      </div>

      <div className="absolute top-4 left-4 z-20 pointer-events-none">
        <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl p-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xl pointer-events-auto">
          <h3 className="text-sm font-black text-[#002B5B] dark:text-blue-400 tracking-tight flex items-center gap-2 uppercase">
            <Globe className="text-blue-600" size={14} /> National GIS Hub
          </h3>
        </div>
      </div>

      <div className="absolute top-4 right-4 z-20 flex flex-col gap-3">
        <div className="bg-white/95 dark:bg-slate-800/95 p-4 rounded-2xl shadow-2xl w-52 border border-slate-100 dark:border-slate-700">
          <div className="space-y-3">
            <div className="space-y-1">
               <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">State</label>
               <select 
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-[10px] font-black text-[#002B5B] dark:text-white outline-none"
               >
                 {STATES_INDIA.map(s => <option key={s} value={s}>{s}</option>)}
               </select>
            </div>
            <button 
              onClick={handleFilterUpdate}
              className="w-full py-2 bg-[#002B5B] dark:bg-blue-600 text-white rounded-lg font-black text-[9px] uppercase tracking-widest shadow-md flex items-center justify-center gap-2"
            >
              <Search size={12} /> Update View
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GISMap;