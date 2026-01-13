import React, { useEffect, useState } from 'react';
import { materialsService, sessionsService } from '../services/api';
import Card from '../components/Card';

const Materials = () => {
  const [materials, setMaterials] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [materialsRes, sessionsRes] = await Promise.all([
        materialsService.getAll(),
        sessionsService.getAll(),
      ]);

      const materialsWithSession = materialsRes.data.map(material => {
        const session = sessionsRes.data.find(s => s.id === material.session_id);
        return {
          ...material,
          session: session || null,
        };
      });

      setMaterials(materialsWithSession);
      setSessions(sessionsRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching materials:', error);
      setLoading(false);
    }
  };

  const groupedBySession = materials.reduce((acc, material) => {
    const sessionTitle = material.session?.title || 'AI Introduction';
    if (!acc[sessionTitle]) {
      acc[sessionTitle] = [];
    }
    acc[sessionTitle].push(material);
    return acc;
  }, {});

  if (loading) {
    return <div className="container mx-auto px-4 py-8">Loading materials...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Conference Materials</h1>
      <p className="text-gray-600 mb-6">
        Access presentations, documents, and resources from conference sessions.
      </p>

      {Object.keys(groupedBySession).length === 0 ? (
        <Card>
          <p className="text-center text-gray-600">No materials available yet.</p>
        </Card>
      ) : (
        Object.entries(groupedBySession).map(([sessionTitle, sessionMaterials]) => (
          <div key={sessionTitle} className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-primary-600">
              {sessionTitle}
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sessionMaterials.map(material => (
                <Card key={material.id}>
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-lg font-semibold">{material.title}</h3>
                    <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                      {material.type}
                    </span>
                  </div>
                  <a
                    href={material.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:underline text-sm"
                  >
                    Download →
                  </a>
                </Card>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Materials;

