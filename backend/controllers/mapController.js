import { readJSONFile } from '../utils/jsonReader.js';

export const getMap = async (req, res) => {
  try {
    const mapData = await readJSONFile('map.json');
    res.json(mapData);
  } catch (error) {
    console.error('Get map error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

