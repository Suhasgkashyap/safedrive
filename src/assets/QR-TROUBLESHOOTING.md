# QR Code Not Showing? Quick Fix Guide

## ✅ Step-by-Step Solution

### 1. Check File Location
Your QR code MUST be in the `public` folder:
```
safedrive/
├── public/
│   └── payment-qr.png  ← Your QR code here
├── src/
└── ...
```

### 2. Check File Name (Case-Sensitive!)
- File name must be exactly: `payment-qr.png`
- NOT: `Payment-QR.png` or `payment-qr.PNG` or `payment-qr.jpg`

### 3. Restart Dev Server
```bash
# Stop the server (Ctrl+C)
# Then restart:
npm run dev
```

### 4. Clear Browser Cache
- Press `Ctrl + Shift + R` (Windows/Linux)
- Or `Cmd + Shift + R` (Mac)
- Or open DevTools (F12) → Network tab → Check "Disable cache"

### 5. Verify Image File
- Make sure it's a valid image file (PNG or JPG)
- Try opening it in an image viewer first
- File size should be reasonable (< 5MB)

### 6. Test the Path Directly
Open in browser:
```
http://localhost:5173/payment-qr.png
```
If this shows your QR code, the app will work!

## 🔧 Alternative Solutions

### Option A: Use Different File Format
If you have a JPG file, update the code:
```typescript
const MY_PAYMENT_QR = '/payment-qr.jpg';
```

### Option B: Use Full URL
```typescript
const MY_PAYMENT_QR = 'http://localhost:5173/payment-qr.png';
```

### Option C: Convert to Base64
1. Go to: https://www.base64-image.de/
2. Upload your QR code
3. Copy the base64 string
4. Update code:
```typescript
const MY_PAYMENT_QR = 'data:image/png;base64,YOUR_BASE64_STRING_HERE';
```

## 🐛 Still Not Working?

### Check Console for Errors
1. Open DevTools (F12)
2. Go to Console tab
3. Look for 404 errors or image loading errors
4. Share the error message

### Verify Public Folder Exists
Make sure you have a `public` folder at the root of your project (same level as `src` folder).

### Check Vite Config
If you have a custom `vite.config.ts`, make sure it's not blocking static assets.

## ✨ Success Checklist
- [ ] File is in `public/payment-qr.png`
- [ ] File name is exactly correct (case-sensitive)
- [ ] Dev server restarted
- [ ] Browser cache cleared
- [ ] Image file is valid and opens normally
- [ ] Can access http://localhost:5173/payment-qr.png directly

If all checked, it should work! 🎉
