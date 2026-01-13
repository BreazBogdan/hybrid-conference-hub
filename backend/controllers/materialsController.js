import { readJSONFile } from '../utils/jsonReader.js';

export const getAllMaterials = async (req, res) => {
  try {
    const materials = await readJSONFile('materials.json');
    res.json(materials);
  } catch (error) {
    console.error('Get materials error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMaterialsBySession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const materials = await readJSONFile('materials.json');
    const sessionMaterials = materials.filter(m => m.session_id === sessionId);
    res.json(sessionMaterials);
  } catch (error) {
    console.error('Get materials by session error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

