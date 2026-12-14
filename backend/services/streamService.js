const { Readable, Transform } = require('stream');
const crypto = require('crypto');

/**
 * Streams wellness records into a CSV format directly to the HTTP response stream
 * Demonstrates: Readable streams, Transform streams, Backpressure handling (Syllabus Topic 2)
 */
const streamWellnessCSV = (records, res) => {
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="caresync_wellness_export.csv"');

  const header = 'Date,Weight (kg),Sleep (hrs),Sleep Quality,Water (ml),Steps,Active Mins,Calories Burned,Mood,Notes\n';
  res.write(header);

  let index = 0;
  const readable = new Readable({
    read() {
      if (index >= records.length) {
        this.push(null); // EOF
        return;
      }
      const item = records[index++];
      const dateStr = item.date ? new Date(item.date).toISOString().split('T')[0] : '';
      const safeNotes = (item.notes || '').replace(/,/g, ';').replace(/\n/g, ' ');
      const row = `${dateStr},${item.weight || ''},${item.sleepHours || ''},${item.sleepQuality || ''},${item.waterIntakeMl || ''},${item.steps || ''},${item.activeMinutes || ''},${item.caloriesBurned || ''},${item.mood || ''},"${safeNotes}"\n`;
      this.push(row);
    }
  });

  readable.pipe(res);
};

/**
 * Demonstrates Buffer creation, encoding, byte size calculation, and SHA-256 hash generation
 * Syllabus Topic 2: Node.js Buffers
 */
const inspectBufferData = (textInput) => {
  const bufUtf8 = Buffer.from(textInput, 'utf-8');
  const bufBase64 = bufUtf8.toString('base64');
  const bufHex = bufUtf8.toString('hex');
  const byteLength = Buffer.byteLength(textInput, 'utf-8');
  
  // Calculate SHA-256 integrity hash using Node crypto
  const hash = crypto.createHash('sha256').update(bufUtf8).digest('hex');

  return {
    rawInput: textInput,
    byteLength,
    isBuffer: Buffer.isBuffer(bufUtf8),
    utf8String: bufUtf8.toString('utf-8'),
    base64String: bufBase64,
    hexString: bufHex,
    sha256Checksum: hash
  };
};

module.exports = {
  streamWellnessCSV,
  inspectBufferData
};
