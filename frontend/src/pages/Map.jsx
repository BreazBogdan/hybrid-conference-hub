import React, { useEffect, useState, useRef } from 'react';
import { mapService, sessionsService } from '../services/api';
import Card from '../components/Card';

const Map = () => {
  const [mapData, setMapData] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredRoom, setHoveredRoom] = useState(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const mapRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    fetchMap();
    fetchSessions();
  }, []);

  const fetchMap = async () => {
    try {
      const response = await mapService.getMap();
      setMapData(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching map:', error);
      setLoading(false);
    }
  };

  const fetchSessions = async () => {
    try {
      const response = await sessionsService.getAll();
      setSessions(response.data || []);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const getNextSessionForRoom = (roomName) => {
    const now = new Date();
    const roomSessions = sessions.filter(s => s.room === roomName);
    
    if (roomSessions.length === 0) return null;
    
    // Sort sessions by day and start_time
    const sortedSessions = roomSessions.sort((a, b) => {
      const dayCompare = (a.day || '').localeCompare(b.day || '');
      if (dayCompare !== 0) return dayCompare;
      return (a.start_time || '').localeCompare(b.start_time || '');
    });
    
    return sortedSessions[0];
  };

  const handleRoomHover = (room, event) => {
    if (room.type === 'hall' && (room.name === 'Hall A' || room.name === 'Hall B' || room.name === 'Hall C')) {
      setHoveredRoom(room);
      setTooltipPosition({ x: event.clientX, y: event.clientY });
    }
  };

  const handleRoomLeave = () => {
    setHoveredRoom(null);
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setScale(prev => Math.max(0.5, Math.min(3, prev * delta)));
  };

  const handleMouseDown = (e) => {
    if (e.button === 0) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
    
    if (hoveredRoom) {
      setTooltipPosition({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleRoomClick = (room) => {
    alert(`You clicked on: ${room.name}\nType: ${room.type}`);
  };

  // Center map on initial load
  useEffect(() => {
    if (mapData && containerRef.current) {
      const containerWidth = containerRef.current.offsetWidth;
      const containerHeight = containerRef.current.offsetHeight;
      const mapWidth = 800; // SVG width
      const mapHeight = 600; // SVG height
      
      // Center the map
      const centerX = (containerWidth - mapWidth) / 2;
      const centerY = (containerHeight - mapHeight) / 2;
      
      setPosition({ x: centerX, y: centerY });
    }
  }, [mapData]);

  const resetView = () => {
    setScale(1);
    if (containerRef.current) {
      const containerWidth = containerRef.current.offsetWidth;
      const containerHeight = containerRef.current.offsetHeight;
      const mapWidth = 800;
      const mapHeight = 600;
      
      const centerX = (containerWidth - mapWidth) / 2;
      const centerY = (containerHeight - mapHeight) / 2;
      
      setPosition({ x: centerX, y: centerY });
    } else {
      setPosition({ x: 0, y: 0 });
    }
  };

  // Modify SVG to add hover handlers
  useEffect(() => {
    if (mapData && mapRef.current) {
      const svgElement = mapRef.current.querySelector('svg');
      if (svgElement) {
        const halls = ['Hall A', 'Hall B', 'Hall C'];
        halls.forEach(hallName => {
          const rects = svgElement.querySelectorAll(`rect[data-room="${hallName}"]`);
          rects.forEach(rect => {
            rect.style.cursor = 'pointer';
            rect.addEventListener('mouseenter', (e) => {
              const room = mapData.rooms?.find(r => r.name === hallName);
              if (room) {
                handleRoomHover(room, e);
              }
            });
            rect.addEventListener('mouseleave', handleRoomLeave);
            rect.addEventListener('mousemove', (e) => {
              if (hoveredRoom) {
                setTooltipPosition({ x: e.clientX, y: e.clientY });
              }
            });
          });
        });
      }
    }
  }, [mapData, hoveredRoom]);

  if (loading) {
    return <div className="container mx-auto px-4 py-8">Loading map...</div>;
  }

  if (!mapData) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <p className="text-center text-gray-600">Map data not available.</p>
        </Card>
      </div>
    );
  }

  const nextSession = hoveredRoom ? getNextSessionForRoom(hoveredRoom.name) : null;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Interactive Map</h1>
        <button
          onClick={resetView}
          className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded"
        >
          Reset View
        </button>
      </div>

      <Card className="p-0 overflow-hidden relative">
        <div
          ref={containerRef}
          className="relative w-full h-[600px] bg-gray-100 overflow-hidden cursor-grab active:cursor-grabbing"
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <div
            ref={mapRef}
            style={{
              transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
              transformOrigin: 'top left',
            }}
            className="absolute"
            dangerouslySetInnerHTML={{ __html: mapData.svg }}
          />
        </div>

        {/* Tooltip for Hall sessions */}
        {hoveredRoom && nextSession && (
          <div
            className="fixed z-50 bg-white border border-gray-300 rounded-lg shadow-xl p-4 pointer-events-none"
            style={{
              left: `${tooltipPosition.x + 10}px`,
              top: `${tooltipPosition.y + 10}px`,
              maxWidth: '300px'
            }}
          >
            <h4 className="font-bold text-gray-900 mb-2">{nextSession.title}</h4>
            {nextSession.speaker && (
              <p className="text-sm text-gray-600 mb-1">Speaker: {nextSession.speaker.name}</p>
            )}
            <p className="text-sm text-gray-600 mb-1">Time: {nextSession.start_time}</p>
            <p className="text-sm text-gray-600">Date: {nextSession.day}</p>
          </div>
        )}

        <div className="p-4 bg-gray-50 border-t">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">
              Zoom: {Math.round(scale * 100)}% | Use mouse wheel to zoom, drag to pan
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500"></div>
              <span>Halls</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500"></div>
              <span>Booths</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-500"></div>
              <span>Restrooms</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-purple-500"></div>
              <span>Stages</span>
            </div>
          </div>
        </div>
      </Card>

      {mapData.rooms && (
        <div className="mt-6">
          <h2 className="text-xl font-semibold mb-4">Map Locations</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mapData.rooms.map((room) => (
              <Card
                key={room.id}
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => handleRoomClick(room)}
              >
                <h3 className="font-semibold">{room.name}</h3>
                <p className="text-sm text-gray-500 capitalize">{room.type}</p>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Map;
