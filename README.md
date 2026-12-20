# suno-download

Unlimited downloading Suno audio clips.

## How

1. Open [Suno](https://suno.com/) and play the desired track.
2. Open Developer Tools (`F12` or `Ctrl + Shift + I`).
3. Navigate to the **Network** tab.
4. Enter `.m4a` in the filter field.
5. Find the audio request and copy its URL.
6. Switch to the **Console** tab.
7. Copy and execute the contents of [script.js](script.js).
8. Run the following command, replacing the example URL with your copied clip URL:
```javascript
download('https://d123456789abcd.cloudfront.net/1/clip/12345678-1234-1234-1234-123456789abc.m4a')
```
9. Wait for the audio file to download automatically.
