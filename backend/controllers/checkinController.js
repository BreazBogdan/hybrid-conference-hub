import QRCode from 'qrcode';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { readJSONFile, writeJSONFile } from '../utils/jsonReader.js';
import { v4 as uuidv4 } from 'uuid';

export const generateQR = async (req, res) => {
  try {
    const userId = req.user.id;
    const users = await readJSONFile('users.json');
    const user = users.find(u => u.id === userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const qrData = JSON.stringify({
      user_id: userId,
      timestamp: Date.now(),
      event: 'hybrid-conference-2024'
    });

    const qrCode = await QRCode.toDataURL(qrData);

    const checkins = await readJSONFile('checkin.json');
    const existingCheckin = checkins.find(c => c.user_id === userId);

    if (existingCheckin) {
      existingCheckin.qr_code = qrCode;
      existingCheckin.timestamp = new Date().toISOString();
    } else {
      checkins.push({
        id: uuidv4(),
        user_id: userId,
        qr_code: qrCode,
        is_checked: false,
        timestamp: new Date().toISOString()
      });
    }

    await writeJSONFile('checkin.json', checkins);

    res.json({ qr_code: qrCode, user_id: userId });
  } catch (error) {
    console.error('Generate QR error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const validateQR = async (req, res) => {
  try {
    const { qr_data } = req.body;

    if (!qr_data) {
      return res.status(400).json({ error: 'QR data required' });
    }

    const parsed = JSON.parse(qr_data);
    const checkins = await readJSONFile('checkin.json');
    const checkin = checkins.find(c => c.user_id === parsed.user_id);

    if (!checkin) {
      return res.status(404).json({ error: 'Invalid QR code' });
    }

    checkin.is_checked = true;
    await writeJSONFile('checkin.json', checkins);

    res.json({ 
      message: 'Check-in successful',
      checkin: {
        user_id: checkin.user_id,
        is_checked: checkin.is_checked,
        timestamp: checkin.timestamp
      }
    });
  } catch (error) {
    console.error('Validate QR error:', error);
    res.status(500).json({ error: 'Invalid QR code' });
  }
};

export const generateBadgePDF = async (req, res) => {
  try {
    const { userId } = req.params;
    const users = await readJSONFile('users.json');
    const user = users.find(u => u.id === userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const checkins = await readJSONFile('checkin.json');
    const checkin = checkins.find(c => c.user_id === userId);

    // Generate QR code
    const qrData = JSON.stringify({
      user_id: userId,
      timestamp: Date.now(),
      event: 'hybrid-conference-2024'
    });
    const qrCodeDataUrl = await QRCode.toDataURL(qrData);

    // Convert data URL to buffer
    const qrImageBytes = Buffer.from(qrCodeDataUrl.split(',')[1], 'base64');

    // Create PDF
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([400, 600]);
    const { width, height } = page.getSize();

    // Colors - modern scheme
    const primaryColor = rgb(0.2, 0.4, 0.8);
    const secondaryColor = rgb(0.9, 0.9, 0.95);
    const accentColor = rgb(0.1, 0.7, 0.5);

    // Background
    page.drawRectangle({
      x: 0,
      y: 0,
      width: width,
      height: height,
      color: secondaryColor,
    });

    // Header
    page.drawRectangle({
      x: 0,
      y: height - 150,
      width: width,
      height: 150,
      color: primaryColor,
    });

    // Title
    const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    
    page.drawText('HYBRID CONFERENCE', {
      x: 20,
      y: height - 60,
      size: 20,
      font: font,
      color: rgb(1, 1, 1),
    });

    page.drawText('2024', {
      x: 20,
      y: height - 85,
      size: 14,
      font: regularFont,
      color: rgb(1, 1, 1),
    });

    // User info
    const nameY = height - 200;
    page.drawText(user.name.toUpperCase(), {
      x: 20,
      y: nameY,
      size: 24,
      font: font,
      color: rgb(0, 0, 0),
    });

    const roleY = nameY - 30;
    page.drawText(`Role: ${user.role.toUpperCase()}`, {
      x: 20,
      y: roleY,
      size: 12,
      font: regularFont,
      color: rgb(0.3, 0.3, 0.3),
    });

    page.drawText('Ticket: STANDARD', {
      x: 20,
      y: roleY - 20,
      size: 12,
      font: regularFont,
      color: rgb(0.3, 0.3, 0.3),
    });

    // QR Code
    const qrImage = await pdfDoc.embedPng(qrImageBytes);
    const qrSize = 120;
    const qrX = (width - qrSize) / 2;
    const qrY = height - 450;

    page.drawImage(qrImage, {
      x: qrX,
      y: qrY,
      width: qrSize,
      height: qrSize,
    });

    // Footer
    page.drawText('Scan QR code for check-in', {
      x: 20,
      y: 50,
      size: 10,
      font: regularFont,
      color: rgb(0.5, 0.5, 0.5),
    });

    // Accent line
    page.drawLine({
      start: { x: 0, y: height - 150 },
      end: { x: width, y: height - 150 },
      thickness: 3,
      color: accentColor,
    });

    const pdfBytes = await pdfDoc.save();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=badge-${userId}.pdf`);
    res.send(Buffer.from(pdfBytes));
  } catch (error) {
    console.error('Generate badge PDF error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

