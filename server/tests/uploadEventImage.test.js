const fs = require('fs');
const os = require('os');
const path = require('path');

// Tests ki images asli uploads folder me nahi, temporary folder me jayengi
const mockUploadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'event-uploads-'));
jest.mock('../config/uploads', () => ({ uploadDirectory: mockUploadDir }));

const express = require('express');
const request = require('supertest');
const { uploadEventImage, getUploadedImageUrl } = require('../middleware/uploadEventImage');
const { errorHandler } = require('../middleware/errorHandler');

// Chhota app, jisme sirf upload middleware hai
const app = express();
app.post('/upload', uploadEventImage.single('image'), (req, res) => {
  res.status(201).json({
    filename: req.file ? req.file.filename : null,
    url: req.file ? getUploadedImageUrl(req.file.filename) : null,
  });
});
app.use(errorHandler);

const smallFile = Buffer.from('fake image bytes');

afterAll(() => {
  fs.rmSync(mockUploadDir, { recursive: true, force: true });
});

describe('uploadEventImage middleware', () => {
  it.each([
    ['image/jpeg', '.jpg'],
    ['image/png', '.png'],
    ['image/webp', '.webp'],
  ])('accepts %s and saves it with %s', async (contentType, extension) => {
    const res = await request(app)
      .post('/upload')
      .attach('image', smallFile, { filename: 'photo', contentType });

    expect(res.status).toBe(201);
    expect(res.body.filename.endsWith(extension)).toBe(true);
    expect(fs.existsSync(path.join(mockUploadDir, res.body.filename))).toBe(true);
  });

  it('does not use the original file name', async () => {
    const res = await request(app)
      .post('/upload')
      .attach('image', smallFile, { filename: 'my-secret-name.jpg', contentType: 'image/jpeg' });

    expect(res.body.filename).not.toContain('my-secret-name');
  });

  it('rejects a file that is not an image with 400', async () => {
    const res = await request(app)
      .post('/upload')
      .attach('image', smallFile, { filename: 'doc.pdf', contentType: 'application/pdf' });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/JPEG, PNG, or WebP/);
  });

  it('rejects a file bigger than 5 MB with 400', async () => {
    const bigFile = Buffer.alloc(5 * 1024 * 1024 + 1);

    const res = await request(app)
      .post('/upload')
      .attach('image', bigFile, { filename: 'big.jpg', contentType: 'image/jpeg' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Event image must be 5 MB or smaller');
  });

  it('rejects more than one image with 400', async () => {
    const res = await request(app)
      .post('/upload')
      .attach('image', smallFile, { filename: 'a.jpg', contentType: 'image/jpeg' })
      .attach('image', smallFile, { filename: 'b.jpg', contentType: 'image/jpeg' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Only one event image can be uploaded');
  });

  it('allows a request with no image', async () => {
    const res = await request(app).post('/upload').field('name', 'no image');

    expect(res.status).toBe(201);
    expect(res.body.filename).toBeNull();
  });
});

describe('getUploadedImageUrl', () => {
  it('builds a public /uploads URL', () => {
    expect(getUploadedImageUrl('abc.jpg')).toBe('/uploads/abc.jpg');
  });

  it('strips folder parts from the file name', () => {
    expect(getUploadedImageUrl('../../secret/abc.jpg')).toBe('/uploads/abc.jpg');
  });
});